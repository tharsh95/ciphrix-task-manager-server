import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { z } from "zod";

const registerSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(6),
    role: z.enum(["admin", "user"]).optional(),
});

const loginSchema = z.object({
    username: z.string(),
    password: z.string(),
});

export const register = async (req: Request, res: Response) => {
    try {
        const { username, password, role } = registerSchema.parse(req.body);

        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            username,
            password: hashedPassword,
            role: role || "user",
        });

        await newUser.save();

        res.status(201).json({ message: "User registered successfully" });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = loginSchema.parse(req.body);

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || "secret",
            { expiresIn: "1h" }
        );

        res.status(200).json({ token, user: { id: user._id, username: user.username, role: user.role } });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};
