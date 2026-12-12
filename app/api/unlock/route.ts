import { NextResponse } from "next/server";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import { createHash } from "crypto";
export const runtime = "nodejs";
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, ssl: { rejectUnauthorized: false } });
export async function POST(request: Request) {
 try {
  const body = await request.json(); const password = String(body?.password ?? "");
  if (!/^\\d{7,10}$/.test(password)) return NextResponse.json({error:"اكتبي كلمة السر بالأرقام بس ❤️"},{status:400});
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHash("sha256").update(forwarded + (process.env.RATE_LIMIT_SALT || "moaz-basent")).digest("hex");
  const rate = await pool.query("SELECT attempts, window_started_at FROM unlock_attempts WHERE ip_hash=$1",[ipHash]);
  if (rate.rowCount && rate.rows[0].attempts >= 8 && Date.now()-new Date(rate.rows[0].window_started_at).getTime() < 900000) return NextResponse.json({error:"استني شوية وجربي تاني يا يبسبوستي ❤️"},{status:429});
  const result = await pool.query("SELECT password_hash FROM love_site_config WHERE id=1");
  if (!result.rowCount) return NextResponse.json({error:"المفاجأة بتجهز، جربي بعد شوية."},{status:503});
  if (!(await bcrypt.compare(password,result.rows[0].password_hash))) {
   await pool.query("INSERT INTO unlock_attempts(ip_hash,attempts,window_started_at) VALUES($1,1,NOW()) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN unlock_attempts.window_started_at < NOW()-INTERVAL '15 minutes' THEN 1 ELSE unlock_attempts.attempts+1 END, window_started_at=CASE WHEN unlock_attempts.window_started_at < NOW()-INTERVAL '15 minutes' THEN NOW() ELSE unlock_attempts.window_started_at END",[ipHash]);
   return NextResponse.json({error:"مش هي دي يا يبسبوستي… فكري في التاريخ المميز ❤️"},{status:401});
  }
  await pool.query("DELETE FROM unlock_attempts WHERE ip_hash=$1",[ipHash]);
  return NextResponse.json({ok:true});
 } catch { return NextResponse.json({error:"حصلت مشكلة بسيطة، جربي تاني بعد لحظة."},{status:500}); }
}