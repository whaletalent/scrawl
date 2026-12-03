"use client";
import { useRouter } from "next/navigation";
import { AccountPage } from "@/components/account/account-page";
import { AvatarEditor } from "@/components/account/avatar-editor";
import { saveAvatar } from "@/lib/account";
import { useT } from "@/i18n/provider";

export default function AvatarPage() {
  const t = useT();
  const router = useRouter();
  return (
    <AccountPage for="ready" title={t.profile.redrawAvatar} wide>
      {({ refresh }) => (
        <AvatarEditor
          saveLabel={t.profile.saveAvatar}
          onSave={async (png) => {
            const failed = await saveAvatar(png);
            if (failed) return t.account.errors[failed];
            await refresh();
            router.push("/profile/");
            return null;
          }}
        />
      )}
    </AccountPage>
  );
}
