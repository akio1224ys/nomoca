"use client";

import { useState } from "react";
import { LogIn, UserRound } from "lucide-react";
import { Button, Card, Chip, TextField } from "@/components/ui/m3";

export function NicknameForm({
  defaultValue,
  participants,
  onSubmit,
}: {
  defaultValue: string;
  participants: string[];
  onSubmit: (nickname: string) => void;
}) {
  const [name, setName] = useState(defaultValue);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) onSubmit(trimmed);
  }

  return (
    <Card variant="outlined" className="p-5" aria-labelledby="nickname-heading">
      <h2 id="nickname-heading" className="title-medium">
        参加する
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <TextField
          label="ニックネーム"
          leadingIcon={UserRound}
          supportingText="この端末に記憶されます"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          autoFocus
        />
        <Button type="submit" variant="filled" icon={LogIn} disabled={!name.trim()} className="self-end">
          参加する
        </Button>
      </form>

      {participants.length > 0 && (
        <div className="mt-4 border-t border-outline-variant pt-4">
          <p className="title-small">すでに参加している人</p>
          <p className="body-small text-on-surface-variant">自分の名前があればタップ</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {participants.map((p) => (
              <Chip key={p} icon={UserRound} onClick={() => onSubmit(p)}>
                {p}
              </Chip>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
