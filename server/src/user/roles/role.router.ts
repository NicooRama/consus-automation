import {Router} from "express";
import {roleController} from "./role.controller";
import {validateAuthOrApiKey} from "../../auth/auth.middleware";

export const roleRouter = Router();

roleRouter.use(validateAuthOrApiKey);
roleRouter.get('', [], roleController.find);
