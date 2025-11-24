import { Router } from "express";

import * as Responsible from '#src/controllers/responsible.controller.js'

const router = Router();

router.post('/auth/login', Responsible.loginResponsible)
router.put('/auth/update', Responsible.updatePasswordResponsible)
router.post('/account', Responsible.getInfoResponsible)

export default router;