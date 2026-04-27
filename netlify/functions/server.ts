import serverless from "serverless-http";
import { createExpressApp } from "../../src/serverApp";
import dotenv from "dotenv";

dotenv.config();

const app = createExpressApp();

export const handler = serverless(app);
