"use client";

import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ofetch } from "ofetch";
import { checkAuth } from "../data/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const querClient = useQueryClient();
  const form = useForm({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  const mutation = useMutation({
    mutationFn: (body) => {
      toast.loading("Logging in", {
        description: "Please wait...",
        id: "login",
      });
      return ofetch("/api/admin/login", {
        method: "post",
        body,
      });
    },
    onSuccess: (res) => {
      querClient.invalidateQueries("auth");
      toast.success("Logged in", {
        description: "You have been successfully logged in.",
        id: "login",
      });
      navigate("/");
    },
    onError: (res) => {
      // return console.log(res?.response?.data?.message);
      let message = res?.response?.data?.message;

      if (!message || message == "Unauthorized") {
        message = "Invalid credentials. Please try again.";
      }

      if (message?.message && typeof message?.message == "string") {
        message = message?.message;
      }

      toast.error("Error while logging in.", {
        id: "login",
        description: message,
      });
    },
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                rules={{
                  required: "Username is required",
                  minLength: {
                    value: 3,
                    message: "Username must be at least 3 characters",
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <Input
                      type="text"
                      placeholder="Enter your username"
                      {...field}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                rules={{
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <Input
                      type="password"
                      placeholder="Enter your password"
                      {...field}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex flex-col gap-4 mt-5">
              <Button
                type="submit"
                className="w-full"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
