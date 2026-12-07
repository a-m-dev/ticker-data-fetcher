import amqp, { Channel, ChannelModel } from "amqplib";
import { RABBITMQ_CONNECTION_STRING } from "../configs";

type RabbitMQInstance = {
  connect: () => Promise<void>;
  assertQueue: (qName: string) => Promise<void>;
  sendMessage: (qName: string, message: string) => Promise<void>;
  consumeMessage: (
    qName: string,
    callback: (message: any) => Promise<void>,
  ) => Promise<void>;
  close: () => Promise<void>;
};

const RabbitMQInstance = (): RabbitMQInstance => {
  let connection: ChannelModel;
  let channel: Channel;

  const connect = async () => {
    try {
      console.log("[RabbitMQ]: Connecting...");
      console.log(
        `[RabbitMQ]: connection string: ${RABBITMQ_CONNECTION_STRING}`,
      );

      connection = await amqp.connect(RABBITMQ_CONNECTION_STRING);
      channel = await connection.createChannel();
      console.log("[RabbitMQ]: Connected successfully");
    } catch (error) {
      console.log(error);
      console.error("[RabbitMQ]: Failed to connect");
    }
  };

  const assertQueue = async (qName: string) => {
    if (!channel) {
      throw new Error("[RabbitMQ]: Channel is not connected");
    }

    await channel.assertQueue(qName);
  };

  const sendMessage = async (qName: string, message: string) => {
    if (!channel) {
      throw new Error("[RabbitMQ]: Channel is not connected");
    }

    channel.sendToQueue(qName, Buffer.from(message));
  };

  const consumeMessage = async (
    qName: string,
    cb: (message: string) => void,
  ) => {
    if (!channel) {
      throw new Error("[RabbitMQ]: Channel is not connected");
    }

    await channel.consume(qName, (message) => {
      if (!message) return;

      cb(message.content.toString());
      // channel.ack(message);
    });
  };

  const close = async () => {
    if (channel) await channel.close();
    if (connection) await connection.close();
    console.log("[RabbitMQ]: Connection closed");
  };

  return {
    connect,
    assertQueue,
    sendMessage,
    consumeMessage,
    close,
  };
};

const RabbitMQClient = RabbitMQInstance();

export default RabbitMQClient;
