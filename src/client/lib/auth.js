import getQueryClient from "./queryClient";
import { ofetch } from "ofetch";

export async function logout(navigate) {
  console.log("koooiii")
  const logoutreq = await ofetch("/api/admin/logout", { method: "post" });
   console.log("llllllllllllll",logoutreq);
  if (logoutreq.status) {
    const queryClient = getQueryClient();
    if (navigate) {
      console.log("yes");
      queryClient.clear();
      navigate("/login");
    } else {
      window.location.href = "/login";
    }
  }
}
