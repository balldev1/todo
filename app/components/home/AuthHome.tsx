"use client";

import * as React from "react";
import axios from "axios";
import Swal from "sweetalert2";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AuthHomeProps = {
  user: any;
  onAuthChange: () => void;
};

export function AuthHome({ user, onAuthChange }: AuthHomeProps) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [openAuth, setOpenAuth] = React.useState(false);

  const isDisabled = !email || !password;

  // login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await axios.post(
        "/api/auth/login",
        { username: email, password },
        { withCredentials: true }
      );

      setOpenAuth(false);
      await Swal.fire({
        icon: "success",
        title: "Login success",
        timer: 1200,
        showConfirmButton: false,
      });

      onAuthChange();
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Login failed",
        text: error.response?.data?.message,
      });
    }
  };

  // logout
  const handleLogout = async () => {
    await axios.post("/api/auth/logout", {}, { withCredentials: true });

    setOpenAuth(false);
    await Swal.fire({
      icon: "success",
      title: "Logged out",
      timer: 1000,
      showConfirmButton: false,
    });

    onAuthChange();
  };

  return (
    <Dialog open={openAuth} onOpenChange={setOpenAuth}>
      <DialogTrigger className="hover:cursor-pointer">
        {user ? "Logout" : "Login"}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {user ? "Confirm logout?" : "Login to your account"}
          </DialogTitle>
        </DialogHeader>

        {!user ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button disabled={isDisabled} type="submit" className="w-full">
              Login
            </Button>
          </form>
        ) : (
          <Button onClick={handleLogout} className="w-full">
            Logout
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
