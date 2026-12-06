import { NextFunction, Request, Response } from "express";

export const SayHallo = (req: Request, res: Response) => {
  return res.status(200).json({
    message: "Hallo from filing worker",
  });
};
