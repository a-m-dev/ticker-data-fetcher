import { Request, Response, NextFunction } from "express";

const ErrorMiddleware = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(error);

  res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

export default ErrorMiddleware;
