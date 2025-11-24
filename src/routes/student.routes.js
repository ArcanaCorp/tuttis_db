import { Router } from "express";
import { authResponsibleMiddleware } from "#src/middlewares/responsible.middleware.js";

import * as Student from '../controllers/student.controller.js'

const router = Router();

//router.post('/update-student', Student.updateStudent)

router.post('/assistence', authResponsibleMiddleware, Student.registerAssistence)

export default router;