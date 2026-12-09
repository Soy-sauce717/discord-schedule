"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CalendarDays,
  Loader2,
  LogIn,
  Users,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
type JoinState =
  | "checking"
  | "login"
  | "ready"
  | "joining"
  | "success"
  | "error";
function JoinGroupContent() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const inviteCode = params.code;
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] =
	useState<JoinState>("checking");
  const [message, setMessage] = useState("");
  const [joinedGroupId, setJoinedGroupId] =
	useState<string | null>(null);
  // ==========================================
  // ログイン状態を確認
  // ==========================================
  useEffect(() => {
	let mounted = true;
	const checkAuth = async () => {
  	const {
    	data: { user: currentUser },
  	} = await supabase.auth.getUser();
  	if (!mounted) return;
  	setUser(currentUser);
  	setState(
    	currentUser ? "ready" : "login"
  	);
	};
	checkAuth();
	const { data: listener } =
  	supabase.auth.onAuthStateChange(
    	(_event, session) => {
      	if (!mounted) return;
      	setUser(session?.user ?? null);
      	setState((current) => {
        	if (
          	current === "joining" ||
          	current === "success"
        	) {
          	return current;
        	}
        	return session?.user
          	? "ready"
          	: "login";
      	});
    	}
  	);
	return () => {
  	mounted = false;
  	listener.subscription.unsubscribe();
	};
  }, []);
  // ==========================================
  // Discordログイン
  // ==========================================
  const loginWithDiscord = async () => {
	setMessage("");
	const redirectUrl = new URL(
  	window.location.pathname,
  	window.location.origin
	).toString();
	const { error } =
  	await supabase.auth.signInWithOAuth({
    	provider: "discord",
    	options: {
      	redirectTo: redirectUrl,
    	},
  	});
	if (error) {
  	setMessage(
    	`ログインエラー：${error.message}`
  	);
	}
  };
  // ==========================================
  // 招待コードからグループ参加
  // ==========================================
  const joinGroup = async () => {
	if (!user || state === "joining") {
  	return;
	}
	setState("joining");
	setMessage("");
	const { data, error } =
  	await supabase.rpc(
    	"join_schedule_group",
    	{
      	p_invite_code: inviteCode,
    	}
  	);
	if (error) {
  	setMessage(error.message);
  	setState("error");
  	return;
	}
	if (!data) {
  	setMessage(
    	"参加先のグループを確認できませんでした。"
  	);
  	setState("error");
  	return;
	}
	setJoinedGroupId(data as string);
	setState("success");
  };
  // ==========================================
  // 画面
  // ==========================================
  return (
	<main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-4">
  	<div className="w-full max-w-md rounded-3xl border bg-white p-6 shadow-xl">
    	<div className="mb-5 text-center">
      	<CalendarDays className="mx-auto h-12 w-12 text-blue-600" />
      	<h1 className="mt-3 text-2xl font-bold">
        	みんなの予定カレンダー
      	</h1>
      	<p className="mt-2 text-sm text-slate-500">
        	グループへの招待
      	</p>
    	</div>
    	{/* 認証確認中 */}
    	{state === "checking" && (
      	<div className="py-6 text-center">
        	<Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
        	<p className="mt-3 text-sm text-slate-500">
          	ログイン状態を確認しています...
        	</p>
      	</div>
    	)}
    	{/* 未ログイン */}
    	{state === "login" && (
      	<div className="space-y-4">
        	<p className="text-center text-sm text-slate-600">
          	グループに参加するには、
          	Discordログインが必要です。
        	</p>
        	<button
          	onClick={loginWithDiscord}
          	className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
        	>
          	<LogIn className="h-5 w-5" />
          	Discordでログイン
        	</button>
      	</div>
    	)}
    	{/* 参加待ち */}
    	{state === "ready" && (
      	<div className="space-y-4">
        	<div className="rounded-xl bg-blue-50 p-4">
          	<div className="flex items-center gap-2">
            	<Users className="h-5 w-5 text-blue-600" />
            	<p className="font-semibold">
              	グループへの参加
            	</p>
          	</div>
          	<p className="mt-2 text-sm text-slate-600">
            	招待URLからグループに参加します。
          	</p>
        	</div>
        	<button
          	onClick={joinGroup}
          	className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
        	>
          	グループに参加する
        	</button>
      	</div>
    	)}
    	{/* 参加処理中 */}
    	{state === "joining" && (
      	<div className="py-6 text-center">
        	<Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
        	<p className="mt-3 text-sm">
          	グループに参加しています...
        	</p>
      	</div>
    	)}
    	{/* 参加成功 */}
    	{state === "success" && (
      	<div className="space-y-4">
        	<div className="rounded-xl bg-emerald-50 p-5 text-center">
          	<CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          	<p className="mt-3 text-lg font-bold text-emerald-700">
            	グループに参加しました！
          	</p>
          	<p className="mt-2 text-sm text-slate-600">
            	グループへの登録が完了しました。
          	</p>
        	</div>
        	<button
          	onClick={() => {
            	router.push(
              	joinedGroupId
                	? `/?group=${encodeURIComponent(
                    	joinedGroupId
                  	)}`
                	: "/"
            	);
          	}}
          	className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
        	>
          	カレンダーへ移動
        	</button>
      	</div>
    	)}
    	{/* 参加失敗 */}
    	{state === "error" && (
      	<div className="space-y-4">
        	<div className="rounded-xl bg-rose-50 p-4">
          	<AlertCircle className="h-7 w-7 text-rose-600" />
          	<p className="mt-2 font-semibold text-rose-700">
            	グループに参加できませんでした
          	</p>
          	<p className="mt-2 text-sm text-rose-600">
            	{message}
          	</p>
        	</div>
        	<button
          	onClick={() => {
            	setState("ready");
            	setMessage("");
          	}}
          	className="w-full rounded-xl border px-4 py-3"
        	>
          	もう一度試す
        	</button>
      	</div>
    	)}
    	{/* ログインエラー */}
    	{state === "login" && message && (
      	<p className="mt-4 text-sm text-rose-600">
        	{message}
      	</p>
    	)}
  	</div>
	</main>
  );
}

export default function JoinGroupPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <JoinGroupContent />
    </Suspense>
  );
}
