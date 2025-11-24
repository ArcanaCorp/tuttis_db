import { Router } from "express";

import collegeRouter from './college.routes.js'
import responsibleRouter from './responsible.routes.js'
import studentRouter from './student.routes.js'

const router = Router();

router.get('/', (req, res) => {
    res.status(200).json({ok: true, message: `API TTUTIS IS READY!!!`})
})

router.use('/college', collegeRouter)
router.use('/responsible', responsibleRouter)
router.use('/student', studentRouter)

export default router;