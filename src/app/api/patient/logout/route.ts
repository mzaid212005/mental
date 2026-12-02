import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true, message: "Logged out." });
  response.cookies.set({
    name: "patient_session",
    value: "",
    maxAge: 0,
    path: "/",
  });
  return response;
}
