import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/m3";

/** 記録フォームの上に出す「◯◯さんとして記録中」（種類モード・杯数モード共用） */
export function RecorderHeader({
  id,
  nickname,
  onChangeNickname,
}: {
  id: string;
  nickname: string;
  onChangeNickname: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary title-medium text-on-primary">
        {[...nickname][0]}
      </span>
      <div className="min-w-0 flex-1">
        <h2 id={id} className="truncate title-medium">
          {nickname} さん
        </h2>
        <p className="body-small text-on-surface-variant">として記録中</p>
      </div>
      <Button variant="text" icon={ArrowLeftRight} onClick={onChangeNickname}>
        切り替え
      </Button>
    </div>
  );
}
