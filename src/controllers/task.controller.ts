import type { Request, Response } from "express";
import Task from "../models/task.model.js";
import { z } from "zod";

interface AuthRequest extends Request {
    user?: any;
}

const taskSchema = z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    status: z.enum(["pending", "completed"]).optional(),
});

export const createTask = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, status } = taskSchema.parse(req.body);
        const newTask = new Task({
            title,
            description,
            status: status || "pending",
            userId: req.user.id,
        });
        await newTask.save();
        res.status(201).json(newTask);
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const getTasks = async (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const tasks = await Task.find()
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Task.countDocuments();

        res.status(200).json({
            tasks,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { title, description, status } = req.body;

        const task = await Task.findOneAndUpdate(
            { _id: id, userId: req.user.id },
            { title, description, status },
            { new: true }
        );

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        // Note: The requirement says "Only Admin users should be able to delete tasks".
        // However, usually users can delete their own tasks.
        // I will implement it such that Admins can delete ANY task, but for now, 
        // let's stick to the requirement: "Only Admin users should be able to delete tasks".
        // This implies normal users CANNOT delete their own tasks? That's a bit unusual but I will follow it.
        // Wait, "hide delete option for normal users" implies they can't delete.
        // So this endpoint will be protected by isAdmin middleware.

        const task = await Task.findByIdAndDelete(id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json({ message: "Task deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};
