import { NextFunction, Request, Response } from "express";

export const SayHallo = (req: Request, res: Response, next: NextFunction) => {
  return res.status(200).json({
    message: "Hallo from filing service",
  });
};
