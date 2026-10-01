import { FlaskConical } from "lucide-react";
import { isFirebaseConfigured } from "@/lib/firebase";

/** Firebase 未設定のときだけ表示される注意書き */
export function DemoBanner() {
  if (isFirebaseConfigured) return null;
  return (
    <div className="flex items-start gap-3 rounded-md bg-tertiary-container px-4 py-3 text-on-tertiary-container">
      <FlaskConical className="mt-0.5 size-5 shrink-0" aria-hidden />
      <p className="body-medium">
        <span className="title-small">デモモードで動作中</span>
        <br />
        データはこのブラウザ内だけに保存されます（Firebase未設定）
      </p>
    </div>
  );
}
