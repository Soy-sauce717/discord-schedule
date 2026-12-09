"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
type Group = {
  id: string;
  name: string;
  created_by: string;
};
export default function GroupTestPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [message, setMessage] = useState("読み込み中...");
  useEffect(() => {
	const loadGroups = async () => {
  	const {
    	data: { user },
    	error: authError,
  	} = await supabase.auth.getUser();
  	if (authError || !user) {
    	setMessage("Discordログインが必要です。");
    	return;
  	}
  	const { data, error } = await supabase.rpc(
    	"get_my_groups"
  	);
  	if (error) {
    	setMessage(`取得エラー：${error.message}`);
    	return;
  	}
  	setGroups((data ?? []) as Group[]);
  	setMessage("");
	};
	loadGroups();
  }, []);
  return (
	<main className="mx-auto max-w-xl p-6">
  	<h1 className="mb-5 text-2xl font-bold">
    	グループ一覧テスト
  	</h1>
  	{message && <p>{message}</p>}
  	{groups.map((group) => (
    	<div
      	key={group.id}
      	className="mb-3 rounded-xl border p-4"
    	>
      	<p className="font-bold">{group.name}</p>
      	<p className="break-all text-xs text-gray-500">
        	{group.id}
      	</p>
    	</div>
  	))}
  	{!message && groups.length === 0 && (
    	<p>所属グループがありません。</p>
  	)}
	</main>
  );
}

