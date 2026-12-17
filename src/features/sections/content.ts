import type { Locale, Localized } from "@/features/i18n/locale";

import type { Month } from "./months";
import type { SchoolStatus } from "./timeline";

/**
 * Entries marked `draft` are placeholders, with the unknown parts in [brackets]. The home page shows
 * them so the layout can be judged; the AI-facing page and files leave them out. Replace the text and
 * drop the flag to publish an entry everywhere.
 */
interface Entry {
  draft?: true;
}

export interface JobEntry {
  id: string;
  role: Localized;
  /** The team within the company, named when the job is opened. */
  team?: Localized;
  org: Localized;
  /** The first and the last month of the job, both included. */
  start: Month;
  end: Month;
  /** What was done there, in full sentences. Shown when the job is opened. */
  points: Localized<readonly string[]>;
  tech: readonly string[];
  /** A square picture in /public, shown in a tile before the name. Without one, the words start right after the line. */
  logo?: string;
  /** Photos from the job, in the order they are shown: a strip that scrolls sideways under what was done. */
  photos?: readonly JobPhoto[];
}

/** A 3:2 photo in /public, shown in a job's strip. */
export interface JobPhoto {
  src: string;
  /** What it shows, for someone who cannot see it. */
  alt: Localized;
}

export interface SchoolEntry {
  id: string;
  name: Localized;
  /** The subject and the place: "Computer Science · Ontario, Canada". */
  detail: Localized;
  /** The month it was or will be finished; for a school still to start, the month it starts. */
  at: Month;
  status: SchoolStatus;
  /** As for a job: shown when there is one. */
  logo?: string;
}

export interface Experience {
  /** In any order: the timeline sorts them by date. */
  jobs: readonly JobEntry[];
  schools: readonly SchoolEntry[];
  born: { year: number; place: Localized };
}

export interface WorkEntry extends Entry {
  id: string;
  title: Localized;
  summary: Localized;
  /** Where it was made: the event, the course or the team. Not the year, which heads its group. */
  meta: Localized;
  /** The list is grouped under it, newest first. */
  year: number;
  /** A prize it won there, shown after the event. */
  award?: Localized;
  /** A prize it won later, elsewhere: shown on a line of its own once the row is open. */
  alsoWon?: Localized;
  /** Languages and tools, as chips in the open row. */
  tech: readonly string[];
  /** A 16:9 still in /public. It is the row's thumbnail and the picture that moves into the open panel. */
  poster: string;
  /** A short silent loop in /public, played once the row is open. It starts on the poster's frame. */
  video?: string;
  /** What the poster shows, when it is a photo: a screenshot or a recording is said to be one without it. */
  posterAlt?: Localized;
  /** More pictures after the poster (or its loop), in the order they are shown. */
  gallery?: readonly WorkShot[];
  /** The source code, or the project's page elsewhere. */
  href?: string;
  /** What `href` leads to, which names its button: the source on GitHub when left out. */
  link?: WorkLink;
  /** Shown instead of a link when the source cannot be shared. */
  note?: Localized;
}

/** A picture after the first in a project's gallery. */
export interface WorkShot {
  /** A 16:9 still in /public: the loop's first frame when there is a loop. */
  poster: string;
  /** A short silent loop in /public, played while this picture is the one shown. */
  video?: string;
  /** What it shows, for someone who cannot see it. */
  alt: Localized;
}

/** Where a project's link goes besides GitHub. */
export type WorkLink = "github" | "protopedia" | "sketchfab" | "appstore" | "site";

export interface ArticleEntry extends Entry {
  /** ISO date, e.g. 2026-11-26, when it is known. */
  date?: string;
  /** In the article's own language. */
  title: string;
  lang: Locale;
  outlet: Localized;
  kind: Localized;
  href: string;
  /** The article's picture in /public. */
  image: string;
}

/** The jobs and schools behind the Experience timeline, the /ai page and llms.txt. */
export const EXPERIENCE: Experience = {
  jobs: [
    {
      id: "woven",
      role: { en: "Software Engineer Intern", ja: "ソフトウェアエンジニア インターン" },
      team: { en: "Arene Simulation", ja: "Arene Simulation" },
      org: { en: "Woven by Toyota", ja: "ウーブン・バイ・トヨタ" },
      start: "2025-06",
      end: "2025-08",
      points: {
        en: [
          "Built a pipeline to convert 3D models from Blender into Unreal Engine and RoadRunner for asset and scenario creation",
          "Developed vehicle model validation tooling (body, wheels, paint), uncovering issues in 95% of existing assets",
          "Designed a customizable shell-based workflow with modular YAML configuration files for conversion/validation setup",
        ],
        ja: [
          "Blenderの3DモデルをUnreal EngineとRoadRunner向けに変換するパイプラインを構築",
          "車体やホイール、塗装を検証するツールを開発し、既存の車両モデルの95%で不具合を検出",
          "変換や検証の設定を複数のYAMLファイルに分け、シェルベースのワークフローを設計",
        ],
      },
      tech: ["Python", "Blender", "Unreal Engine"],
      logo: "/experience/woven.png",
    },
    {
      id: "mics",
      role: { en: "Software Engineer Intern", ja: "ソフトウェアエンジニア インターン" },
      org: { en: "Medical Informatics Co., Ltd.", ja: "Medical Informatics Co., Ltd." },
      start: "2024-05",
      end: "2025-06",
      points: {
        en: [
          "Built an electronic medical record system for 100+ home health care clinics (30,000+ patients) in Japan",
          "Refactored and optimized AI-based documentation functions, reducing operational costs by 97%",
          "Designed a statistical tool with charts, data tables, and CSV downloads extracted from medical records to analyze clinic management indicators",
        ],
        ja: [
          "国内の在宅医療クリニック100院以上（患者数3万人以上）で使われている電子カルテを開発",
          "AIによる記録作成機能をリファクタリング・最適化し、運用コストを97%削減",
          "電子カルテのデータをもとに、経営指標をグラフや表で確認し、CSVで出力できる分析ツールを設計",
        ],
      },
      tech: ["Next.js", "Ruby on Rails", "REST API"],
      logo: "/experience/mics.png",
    },
    {
      id: "geesehacks",
      role: { en: "Founder & Director", ja: "ハッカソン立ち上げ / 代表" },
      org: { en: "GeeseHacks", ja: "GeeseHacks" },
      start: "2024-01",
      end: "2025-01",
      points: {
        en: [
          "Led a team of 40 members in organizing a 300-participant hackathon on Jan. 25–26, 2025",
          "Secured $22k from industry giants such as Google, SunLife, and CS-CAN",
        ],
        ja: [
          "40人のチームを率い、2025年1月25〜26日に300人が参加するハッカソンを開催",
          "Google、SunLife、CS-CANなどの大手企業から約300万円の協賛を獲得",
        ],
      },
      tech: ["Management"],
      logo: "/experience/geesehacks.png",
      photos: [
        {
          src: "/experience/geesehacks-organizers.jpg",
          alt: {
            en: "Organizers gathered round a laptop at the front of a lecture hall",
            ja: "講義室の前で、ノートパソコンを囲む運営メンバー",
          },
        },
        { src: "/experience/geesehacks-hall.jpg", alt: { en: "A lecture hall full of participants", ja: "参加者でいっぱいの講義室" } },
        { src: "/experience/geesehacks-team.jpg", alt: { en: "The organizing team together", ja: "運営チームの集合写真" } },
        {
          src: "/experience/geesehacks-geese.jpg",
          alt: {
            en: "Organizers holding up the GeeseHacks logo and a hand-drawn goose",
            ja: "GeeseHacksのロゴと手描きのガチョウを掲げる運営メンバー",
          },
        },
        { src: "/experience/geesehacks-lift.jpg", alt: { en: "Organizers lifting a teammate overhead", ja: "メンバーを担ぎ上げる運営チーム" } },
        {
          src: "/experience/geesehacks-chart.jpg",
          alt: {
            en: "A chart of the top five places' dollar totals, from 5:40 to 8:00 PM",
            ja: "午後5時40分から8時までの、上位5位の金額の推移を示すグラフ",
          },
        },
      ],
    },
    {
      id: "kagayaki",
      role: { en: "System Management Intern", ja: "システムエンジニア インターン" },
      org: { en: "Medical Corporation Kagayaki", ja: "医療法人かがやき" },
      start: "2022-07",
      end: "2022-08",
      points: {
        en: [
          "Developed and implemented QR code tracking system for blood containers used in transfusions",
          "Streamlined the process with a flowchart, enabling the first home blood transfusions in province",
          "The system is now implemented in several clinics, and over 100 patients have received blood transfusions at home",
        ],
        ja: [
          "在宅輸血用の血液容器をQRコードで追跡するシステムを開発・導入",
          "輸血の手順をフローチャートにまとめ、岐阜県初の在宅輸血を実現",
          "現在は複数のクリニックで使われており、これまでに100人以上の患者さんが自宅で輸血を受けています",
        ],
      },
      tech: ["JavaScript"],
      logo: "/experience/kagayaki.png",
    },
  ],
  schools: [
    {
      id: "hamamatsu",
      name: { en: "Hamamatsu University School of Medicine", ja: "浜松医科大学" },
      detail: { en: "Medicine · Shizuoka, Japan", ja: "医学科 · 静岡県" },
      at: "2027-04",
      status: "starting",
      logo: "/experience/hamamatsu.png",
    },
    {
      id: "waterloo",
      name: { en: "Waterloo", ja: "ウォータールー大学" },
      detail: { en: "Computer Science · Ontario, Canada", ja: "コンピュータサイエンス · カナダ・オンタリオ州" },
      at: "2027-04",
      status: "graduating",
      logo: "/experience/waterloo.png",
    },
    {
      id: "seaquam",
      name: { en: "Seaquam Secondary School", ja: "シークアム高校" },
      detail: { en: "British Columbia, Canada", ja: "カナダ・ブリティッシュコロンビア州" },
      at: "2022-06",
      status: "graduated",
    },
    {
      id: "honjo",
      name: { en: "Honjo Junior High School", ja: "本荘中学校" },
      detail: { en: "Gifu, Japan", ja: "岐阜県" },
      at: "2019-03",
      status: "graduated",
    },
  ],
  born: { year: 2003, place: { en: "Born in Aichi, raised in Gifu", ja: "愛知県生まれ、岐阜県育ち" } },
};

/** Newest first, so each year's projects come together: the list shows them under their year. */
export const WORK: readonly WorkEntry[] = [
  {
    id: "my-pharmacist",
    title: { en: "My Pharmacist", ja: "My Pharmacist" },
    summary: {
      en: "Snap the pills in your hand, and it tells you, pill by pill, whether to take it now. Your pharmacy can see the whole week at a glance.",
      ja: "錠剤の服用確認アプリ。手のひらの錠剤を撮るだけで、今飲んでいいかを一錠ずつ教えてくれます。薬局は1週間分の服薬をひと目で管理でき、緊急対応にかかる時間を短縮できます。",
    },
    meta: { en: "CS480/497 project · Waterloo", ja: "CS480/497 プロジェクト · ウォータールー大学" },
    year: 2026,
    tech: ["Swift", "SwiftUI", "Vision", "Core ML", "OpenAI API"],
    poster: "/work/my-pharmacist.jpg",
    gallery: [
      {
        poster: "/work/my-pharmacist-dashboard.jpg",
        alt: { en: "The pharmacy's dashboard, with a week of doses for each patient", ja: "薬局向けのダッシュボード。患者さんごとに1週間の服薬が並ぶ" },
      },
    ],
    href: "https://github.com/18gen/my-pharmacist",
  },
  {
    id: "communify",
    title: { en: "Communify", ja: "Communify" },
    summary: {
      en: "Snap a cracked sidewalk or a missing ramp, and AI judges how urgent it is and what the repair will cost. The city follows every report on a 3D map until it's done.",
      ja: "インフラ管理システム。ひび割れた歩道などを撮ると、AIが緊急度と修理費を見積もります。行政側では3Dマップ上で報告から修理完了まで追跡可能。",
    },
    meta: { en: "UofTHacks 13", ja: "UofTHacks 13" },
    year: 2026,
    tech: ["Next.js", "FastAPI", "Gemini", "LangGraph", "Mapbox"],
    poster: "/work/communify.jpg",
    video: "/work/communify.mp4",
    gallery: [
      {
        poster: "/work/communify-problem.jpg",
        alt: { en: "The problem: no one knows whose job it is to fix a broken sidewalk", ja: "壊れた歩道の補修を誰が担当するのかわからないという課題" },
      },
      { poster: "/work/communify-architecture.jpg", alt: { en: "How Communify is built", ja: "Communifyのシステム構成図" } },
    ],
    href: "https://github.com/shauraya-mohan/uofthacks-13",
  },
  {
    id: "hibikey",
    title: { en: "Hibikey", ja: "Hibikey" },
    summary: {
      en: "A keyboard that writes across languages. It explains the message you got, rewrites your reply in the tone you pick, and takes edits like \"a bit more formal\", all without leaving the chat.",
      ja: "AI翻訳キーボード。届いたメッセージの意味を説明し、自分の返事を選んだトーンに書き換え、「もう少し丁寧に」のような指示にも応えます。翻訳アプリとチャットを行き来する必要はありません。",
    },
    meta: { en: "Shipped on the App Store", ja: "App Storeで公開" },
    year: 2026,
    tech: ["Swift", "SwiftUI", "Supabase", "Groq", "Whisper", "DeepL"],
    poster: "/work/hibikey.jpg",
    posterAlt: {
      en: "Three screens of the keyboard in a chat: a reply idea for the message received, tones for what was typed, and the same reply made more formal",
      ja: "チャットでのキーボードの3画面。届いたメッセージへの返事の案、入力した文のトーン違い、より丁寧に書き直した返事",
    },
    gallery: [
      {
        poster: "/work/hibikey-refine.jpg",
        alt: {
          en: "The keyboard itself, asking for \"bit more formal\" in plain words, and the reply sent",
          ja: "キーボード本体、「bit more formal」と言葉で指示しているところ、送信した返事",
        },
      },
    ],
    href: "https://apps.apple.com/ca/app/hibikey/id6756027813",
    link: "appstore",
  },
  {
    id: "lost-in-japan",
    title: { en: "Lost in Japan", ja: "Lost in Japan" },
    summary: {
      en: "When an earthquake hits, an AI calls you first. It calms you in your own language, asks where you are, and puts you on the rescuers' map.",
      ja: "災害時を想定した避難AI。現在地から音声通話を通して、どこにいけばいいのかを誘導しながら、救助者の地図にあなたを載せます。",
    },
    meta: { en: "ElevenLabs Worldwide Hackathon", ja: "ElevenLabs Worldwide Hackathon" },
    year: 2025,
    tech: ["Next.js", "ElevenLabs", "Mapbox", "Clerk"],
    poster: "/work/lost-in-japan.jpg",
    posterAlt: {
      en: "Three screens on a phone: the start, before the call, and during it",
      ja: "スマートフォンでの起動時、通話前、通話中の3画面",
    },
    gallery: [
      {
        poster: "/work/lost-in-japan-desktop.jpg",
        alt: {
          en: "A call on a computer: the caller's place on a map above the conversation",
          ja: "パソコンでの通話。地図に現在地、その下に会話",
        },
      },
    ],
    href: "https://github.com/18gen/lost-in-japan",
  },
  {
    id: "dr-paddle",
    title: { en: "Dr. Paddle", ja: "Dr. Paddle" },
    summary: {
      en: "Hold a handwritten prescription up to the camera, and every dose becomes a reminder in Google Calendar. Built in three hours.",
      ja: "処方箋の自動予定化アプリ。手書きの処方箋を撮影すると、錠剤や服用時間がGoogleカレンダーに自動登録されます。",
    },
    meta: { en: "ERNIE AI Hackathon", ja: "ERNIE AI ハッカソン" },
    year: 2025,
    award: { en: "1st Place", ja: "優勝" },
    tech: ["Python", "FastAPI", "PaddleOCR", "Google Calendar API"],
    poster: "/work/dr-paddle.jpg",
    gallery: [
      {
        poster: "/work/dr-paddle-calendar.jpg",
        alt: { en: "Each dose as a reminder in Google Calendar", ja: "Googleカレンダーに入った、飲む時間ごとのリマインダー" },
      },
      { poster: "/work/dr-paddle-building.jpg", alt: { en: "Building it during the hackathon", ja: "ハッカソンでの開発風景" } },
      {
        poster: "/work/dr-paddle-pitch.jpg",
        alt: { en: "Showing the demo on a phone in the final presentation", ja: "最終発表で、スマホでデモを見せているところ" },
      },
      {
        poster: "/work/dr-paddle-demo.jpg",
        alt: { en: "Presenting the reminders it made in Google Calendar", ja: "Googleカレンダーに入ったリマインダーを見せながら発表しているところ" },
      },
      { poster: "/work/dr-paddle-winners.jpg", alt: { en: "Everyone at the hackathon after the awards", ja: "表彰のあとの参加者の集合写真" } },
    ],
    href: "https://github.com/fdb02983rhy/ERNIE-AI-hackathon-2025",
  },
  {
    id: "isochrone",
    title: { en: "Isochrone Mapping", ja: "面マップ" },
    summary: {
      en: "Maps draw a line from A to B. This shades everywhere you can reach in, say, 15 minutes, by car or on foot, along the real roads.",
      ja: "面で見る地図アプリ。通常は出発と到着を「線」でつなぎ「時間」を表示するところを、「時間」から逆算し到達可能の「面」を表示。在宅医療の診療圏の把握などに使えます。",
    },
    meta: { en: "Personal Project", ja: "個人開発" },
    year: 2025,
    tech: ["Next.js", "TypeScript", "Mapbox", "OpenRouteService"],
    poster: "/work/isochrone.jpg",
    video: "/work/isochrone.mp4",
    href: "https://github.com/18gen/isochrone-mapping",
  },
  {
    id: "truvote",
    title: { en: "TruVote", ja: "TruVote" },
    summary: {
      en: "Online voting where your face is your ID. No one can vote twice or as someone else, and you can check that your vote was counted.",
      ja: "顔認証でなりすましや二重投票を防ぐオンライン投票システム。自分の票が集計されたかどうかも確認できます。",
    },
    meta: { en: "Hack Canada", ja: "Hack Canada" },
    year: 2025,
    tech: ["Next.js", "Flask", "Face recognition", "Supabase"],
    poster: "/work/truvote.jpg",
    href: "https://github.com/18gen/hack-canada",
  },
  {
    id: "bullet-math",
    title: { en: "Bullet Math", ja: "Bullet Math" },
    summary: {
      en: "A speed-math race for friends. Everyone in a room gets the same sum, the first right answer scores, and the next sum goes to everyone at once.",
      ja: "友だちと競う暗算レース。ルームの全員に同じ問題が出て、いちばん早く正解した人に1点。次の問題が全員に同時に届きます。",
    },
    meta: { en: "Group Project · University of Waterloo", ja: "グループプロジェクト · ウォータールー大学" },
    year: 2025,
    tech: ["Rust", "warp", "Tokio", "WebSocket", "JavaScript"],
    poster: "/work/bullet-math.jpg",
    posterAlt: {
      en: "A sum, the time left and two players' scores, drawn for Bullet Math",
      ja: "Bullet Math のイメージ：問題と残り時間、2人の得点",
    },
    gallery: [
      {
        poster: "/work/bullet-math-play.jpg",
        alt: {
          en: "Two players in their own browsers, racing to answer the same sum",
          ja: "2人がそれぞれのブラウザで、同じ問題に早く答えようとしているところ",
        },
      },
      {
        poster: "/work/bullet-math-how.jpg",
        alt: {
          en: "How it works: a Rust server sends the same sum to every player in a room over WebSockets",
          ja: "しくみ：Rust のサーバーが、ルームの全員に WebSocket で同じ問題を送る",
        },
      },
    ],
    href: "https://github.com/danielyousif1/bullet-math",
  },
  {
    id: "suikawari",
    title: { en: "Suikawari", ja: "Suikawari" },
    summary: {
      en: "In suikawari, a blindfolded player finds the watermelon by friends' shouts. This is that voice for blind walkers: a camera that tells them, in their ear, what's ahead.",
      ja: "スイカ割りの声かけをヒントに、目の不自由な方の歩行を支えるアプリを作りました。カメラに映った前方の様子を音声で伝えます。",
    },
    meta: { en: "UofTHacks 12", ja: "UofTHacks 12" },
    year: 2025,
    tech: ["Next.js", "Python", "YOLOv8", "OpenAI API", "Coqui TTS"],
    poster: "/work/suikawari-helmet.jpg",
    posterAlt: {
      en: "Trying on the helmet, a phone's camera on top",
      ja: "スマホのカメラを載せたヘルメットをかぶったところ",
    },
    gallery: [
      {
        poster: "/work/suikawari.jpg",
        video: "/work/suikawari.mp4",
        alt: { en: "Walking with the helmet, its camera looking ahead", ja: "ヘルメットのカメラで前を見ながら歩くところ" },
      },
      { poster: "/work/suikawari-how.jpg", alt: { en: "How Suikawari is built", ja: "Suikawariのシステム構成図" } },
    ],
    href: "https://github.com/BennyWu1210/suikawari",
  },
  {
    id: "meta-connect",
    title: { en: "Meta Connect", ja: "Meta Connect" },
    summary: {
      en: "AI agents that talk like you chat with other people's agents first, find who you'd get along with, and suggest what to say.",
      ja: "AIエージェント同士のマッチングアプリ。ユーザーのクローンが、先に相手のAIと話して相性を確かめ数値化、最初の会話も伴走します。",
    },
    meta: { en: "Meta Llama Hackathon", ja: "Meta Llama Hackathon" },
    year: 2024,
    tech: ["Next.js", "Nebius", "Llama 3.2"],
    poster: "/work/meta-connect.jpg",
    video: "/work/meta-connect.mp4",
    gallery: [
      { poster: "/work/meta-connect-team.jpg", alt: { en: "Building it with the team", ja: "チームでの開発風景" } },
      { poster: "/work/meta-connect-judges.jpg", alt: { en: "Showing it to the judges", ja: "審査員に作品を紹介する様子" } },
    ],
    href: "https://github.com/Ri-Hong/Meta-Connect",
  },
  {
    id: "live-story",
    title: { en: "LiveStory", ja: "LiveStory" },
    summary: {
      en: "A picture book whose characters talk back. Children ask them questions out loud and hear how they feel.",
      ja: "登場人物と話せる絵本。子どもが声で話しかけると、キャラクターが自分の気持ちを語り返します。",
    },
    meta: { en: "Cal Hacks 11.0", ja: "Cal Hacks 11.0" },
    year: 2024,
    award: { en: "Vapi prize winner", ja: "Vapi賞" },
    tech: ["Python", "Reflex", "Vapi API"],
    poster: "/work/live-story.jpg",
    video: "/work/live-story.mp4",
    gallery: [{ poster: "/work/live-story-team.jpg", alt: { en: "The team at Cal Hacks 11.0", ja: "Cal Hacks 11.0 でのチーム" } }],
    href: "https://github.com/pranavbedi/LiveStory",
  },
  {
    id: "how-was-your-day",
    title: { en: "How Was Your Day?", ja: "今日どうだった？" },
    summary: {
      en: "Nobody remembers everything the doctor said. This records the visit, sums it up plainly, and sends it on LINE to the patient and their family.",
      ja: "診療での会話のやりとりを音声から記録し「患者、患者の家族、医師」の三者で要約を共有できることで、診察結果に対する理解を深めるプロダクト。",
    },
    meta: { en: "Moisen Medical Hackathon", ja: "Moisen メディカルハッカソン" },
    year: 2024,
    award: { en: "1st Place", ja: "優勝" },
    alsoWon: { en: "", ja: "ヒーローズ・リーグ 2024 受賞（ODCC・ドコモ）" },
    tech: ["React", "TypeScript", "LINE Messaging API", "OpenAI API"],
    poster: "/work/how-was-your-day.jpg",
    href: "https://protopedia.net/prototype/5478",
    link: "protopedia",
  },
  {
    id: "caitlyn",
    title: { en: "Caitlyn", ja: "Caitlyn" },
    summary: {
      en: "A ray tracer a student team is writing from scratch in C++ to render a short film, following each ray of light as it bounces.",
      ja: "学生チームがC++でゼロから作るレイトレーサー。跳ね返る光を一本ずつ追いかけて、短編映画の映像を描きます。",
    },
    meta: { en: "Team Project · Waterloo", ja: "ウォータールー大学のチーム" },
    year: 2024,
    tech: ["C++", "CMake", "Docker"],
    poster: "/work/caitlyn.jpg",
    posterAlt: {
      en: "Coloured, glass and mirror spheres on a floor, rendered by Caitlyn",
      ja: "Caitlyn で描いた、床に並ぶ色つきやガラス、鏡の球",
    },
    gallery: [
      {
        poster: "/work/caitlyn-pixel.jpg",
        alt: {
          en: "A pixel-art figure among coloured spheres, rendered by Caitlyn",
          ja: "Caitlyn で描いた、色つきの球に囲まれたピクセルアートの人物",
        },
      },
      {
        poster: "/work/caitlyn-room.jpg",
        alt: {
          en: "Glass and mirror spheres and a glowing light in a coloured room, rendered by Caitlyn",
          ja: "Caitlyn で描いた、ガラスや鏡の球と光る玉が並ぶ色つきの部屋",
        },
      },
    ],
    href: "https://github.com/cypraeno/caitlyn",
  },
  {
    id: "memory-lane",
    title: { en: "Y+Our Memory Lane", ja: "Y+Our Memory Lane" },
    summary: {
      en: "Street View as a time-lapse: watch one corner change over the years, then add your own photos and stories of the place.",
      ja: "同じ場所のストリートビューを年ごとにつないだタイムラプス。街の移り変わりを眺め、自分の写真や思い出も重ねられます。",
    },
    meta: { en: "UofTHacks 11", ja: "UofTHacks 11" },
    year: 2024,
    tech: ["Django", "HTML/CSS", "Google Maps API", "Cohere API"],
    poster: "/work/memory-lane.jpg",
    video: "/work/memory-lane.mp4",
    href: "https://github.com/18gen/UofTHacks2024",
  },
  {
    id: "modelling",
    title: { en: "3D Modelling", ja: "3Dモデリング" },
    summary: {
      en: "Low-poly models made in Blender: a cherry tree, a floating island and a goat. The tree alone has nearly 20,000 views on Sketchfab.",
      ja: "Blenderで作ったローポリの3Dモデル。桜の木、浮島、ヤギの3作品で、桜の木だけでSketchfabで約2万回見られています。",
    },
    meta: { en: "Blender", ja: "Blender" },
    year: 2023,
    tech: ["Blender"],
    poster: "/work/modelling-sakura.jpg",
    posterAlt: { en: "A low-poly cherry tree in bloom", ja: "満開の桜の木のローポリモデル" },
    gallery: [
      {
        poster: "/work/modelling-island.jpg",
        alt: {
          en: "A floating island with a waterfall, a cherry tree and goats",
          ja: "滝と桜の木とヤギのいる浮島",
        },
      },
      { poster: "/work/modelling-goat.jpg", alt: { en: "A low-poly goat", ja: "ローポリのヤギ" } },
    ],
    href: "https://sketchfab.com/18gen",
    link: "sketchfab",
  },
  {
    id: "sustainable-chef",
    title: { en: "Sustainable Chef", ja: "Sustainable Chef" },
    summary: {
      en: "Tell it what's about to go off, and it suggests a recipe that uses it up, with a picture of the finished dish.",
      ja: "期限が近い食材から、使い切れるレシピを提案。できあがりの写真まで生成します。OpenAI APIを使った、最初のプロダクトです。",
    },
    meta: { en: "Hack the Change", ja: "Hack the Change" },
    year: 2023,
    tech: ["Flask", "HTML/CSS", "OpenAI API", "DALL·E"],
    poster: "/work/sustainable-chef.jpg",
    video: "/work/sustainable-chef.mp4",
    href: "https://github.com/18gen/receipt-generator",
  },
  {
    id: "chess",
    title: { en: "Chess Game", ja: "チェスゲーム" },
    summary: {
      en: "Chess written entirely in C++, with computer opponents at four levels and graphics drawn in XQuartz.",
      ja: "C++のみで開発したチェスゲーム。4段階の強さのコンピュータと対戦でき、画面はXQuartzで描いています。",
    },
    meta: { en: "CS246 group project · Waterloo", ja: "CS246 グループ課題 · ウォータールー大学" },
    year: 2023,
    tech: ["C++", "XQuartz"],
    poster: "/work/chess.jpg",
    video: "/work/chess.mp4",
    note: {
      en: "The source code is not shareable due to academic policies.",
      ja: "大学の規定により、ソースコードは公開していません。",
    },
  },
];

const INTERVIEW = { en: "Interview", ja: "インタビュー" };
const COMEDIA = { en: "co-media", ja: "コメディア" };

/** Newest first. The pictures are the articles' own, shown with the links to them. */
export const ARTICLES: readonly ArticleEntry[] = [
  {
    date: "2026-11-26",
    title: "〈合格者インタビュー〉23歳男性　海外大4年生　浜松医科大学に合格！",
    lang: "ja",
    outlet: { en: "Morris LAB", ja: "Morris LAB" },
    kind: INTERVIEW,
    href: "https://toyamauniv.thebase.in/blog/2026/11/26/112550",
    image: "/articles/morris.jpg",
  },
  {
    date: "2025-03-05",
    title: "医療現場とテクノロジーの架け橋になる ー 市橋源さん（後編）",
    lang: "ja",
    outlet: COMEDIA,
    kind: { en: "Interview, part 2", ja: "インタビュー（後編）" },
    href: "https://www.co-media.jp/article/30055",
    image: "/articles/comedia-2.jpg",
  },
  {
    date: "2025-03-05",
    title: "Googleも支援！社会実装型ハッカソン「GeeseHacks」を企画した大学生 ー 市橋源さん（前編）",
    lang: "ja",
    outlet: COMEDIA,
    kind: { en: "Interview, part 1", ja: "インタビュー（前編）" },
    href: "https://www.co-media.jp/article/30054",
    image: "/articles/comedia-1.jpg",
  },
  {
    date: "2025-02-08",
    title: "The winners of GeeseHacks and what's next for this student-run hackathon",
    lang: "en",
    outlet: { en: "Imprint", ja: "Imprint" },
    kind: { en: "News", ja: "ニュース" },
    href: "https://uwimprint.ca/the-winners-of-geesehacks-and-whats-next-for-this-student-run-hackathon/",
    image: "/articles/imprint.jpg",
  },
  {
    date: "2024-12-22",
    title: "ハッカソンは日本を変えるかもしれない",
    lang: "ja",
    outlet: { en: "note", ja: "note" },
    kind: { en: "Essay", ja: "エッセイ" },
    href: "https://note.com/gen3215/n/n062f7019e8b7",
    image: "/articles/note.jpg",
  },
];

export function published<T extends Entry>(entries: readonly T[]): T[] {
  return entries.filter((entry) => !entry.draft);
}
