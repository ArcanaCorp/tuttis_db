import { Router } from "express";

import * as College from '../controllers/college.controller.js'

const router = Router();

router.get('/account', College.getInfoCollege)

export default router;