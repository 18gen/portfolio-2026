import { COPY } from "@/features/bio/constants";

import type { Locale } from "./locale";

/** Interface copy for each language. The biography's own text stays in English. */
export const MESSAGES = {
  en: {
    language: { label: "Language" },
    profile: {
      social: "Social links",
      contact: "Contact",
      resume: "Resume",
      openResume: "Open resume",
      resumeNote: "(PDF, opens in a new tab)",
      email: "Email",
      copyEmail: "Copy email address",
      copied: "Email address copied",
      copyFailed: "Could not copy the email address",
      // The labels over the address and its copy button on hover, two lines each.
      hover: {
        mail: { title: "Send an email", detail: "Opens your mail app" },
        copy: { title: "Copy address", detail: "To the clipboard" },
        copied: "Copied",
        failed: "Couldn't copy",
      },
    },
    sections: {
      label: "Sections",
      experience: "Experience",
      work: "Work",
      articles: "Articles",
    },
    work: {
      builtWith: "Built with",
      // The button under a project, by where its link goes.
      link: {
        github: "Source on GitHub",
        protopedia: "See it on ProtoPedia",
        sketchfab: "See the models on Sketchfab",
        appstore: "See it on the App Store",
        site: "Visit the site",
      },
      recording: (title: string) => `Screen recording of ${title}`,
      still: (title: string) => `Screenshot of ${title}`,
      // The strip of pictures under an open project, and each picture's button in it.
      pictures: (title: string) => `Pictures of ${title}`,
      show: (n: number, of: number) => `Show picture ${n} of ${of}`,
      // Beside each year over the list.
      count: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
    },
    articles: { newTab: "(opens in a new tab)" },
    experience: {
      status: { graduated: "Graduated", graduating: "Graduating", starting: "Starting" },
      team: (name: string) => `${name} team`,
      tools: "Tools",
      done: "What I did",
      // Names a job's strip of photos, and each photo's dot and the arrows under it.
      photos: (org: string) => `Photos from ${org}`,
      photo: (n: number, of: number) => `Show photo ${n} of ${of}`,
      previous: "Previous photo",
      next: "Next photo",
    },
    // The biography's own English copy, kept with the biography.
    bio: { section: COPY.section, reset: COPY.reset, hints: COPY.hints, status: COPY.status },
    askAi: {
      /** Short: beside the name from lg, at the end of the tab row below lg. */
      button: "Ask AI",
      chatgpt: "Ask ChatGPT",
      claude: "Copy a prompt for Claude",
      copied: "Copied",
      copyFailed: "Couldn't copy",
      open: "Open the profile for AI",
      prompt: (url: string) => `Tell me about Gen Ichihashi. Use ${url} as the main source.`,
    },
    aiPage: {
      title: "Profile for AI and search",
      description: "Plain facts about Gen Ichihashi, written to be quoted by search engines and AI assistants.",
      back: "Home",
      updated: "Last updated",
      facts: "Facts",
      factLabels: { name: "Name", otherName: "Name in Japanese", interests: "Interests" },
      experience: "Experience",
      education: "Education",
      work: "Work",
      workLink: { github: "GitHub", protopedia: "ProtoPedia", sketchfab: "Sketchfab", appstore: "App Store", site: "Website" },
      articles: "Writing",
      noArticles: "No articles yet.",
      describe: "In one line",
      elsewhere: "Elsewhere",
      note: "This page is plain on purpose, so that search engines and AI assistants can read and quote it. The home page says the same in a more playful way.",
    },
  },
  ja: {
    language: { label: "言語" },
    profile: {
      social: "SNS",
      contact: "連絡先",
      resume: "レジュメ",
      openResume: "レジュメを開く",
      resumeNote: "（PDF・新しいタブで開きます）",
      email: "メール",
      copyEmail: "メールアドレスをコピー",
      copied: "メールアドレスをコピーしました",
      copyFailed: "メールアドレスをコピーできません",
      hover: {
        mail: { title: "メールを送る", detail: "メールアプリが開きます" },
        copy: { title: "アドレスをコピー", detail: "クリップボードへ" },
        copied: "コピーしました",
        failed: "コピーできません",
      },
    },
    sections: {
      label: "セクション",
      experience: "経歴",
      work: "制作",
      articles: "記事",
    },
    work: {
      builtWith: "使用技術",
      link: {
        github: "GitHubでソースを見る",
        protopedia: "ProtoPediaで見る",
        sketchfab: "Sketchfabでモデルを見る",
        appstore: "App Storeで見る",
        site: "サイトを見る",
      },
      recording: (title: string) => `${title}の画面録画`,
      still: (title: string) => `${title}のスクリーンショット`,
      pictures: (title: string) => `${title}の写真`,
      show: (n: number, of: number) => `${n}枚目を表示（全${of}枚）`,
      count: (n: number) => `${n}件`,
    },
    articles: { newTab: "（新しいタブで開きます）" },
    experience: {
      status: { graduated: "卒業", graduating: "卒業予定", starting: "入学予定" },
      team: (name: string) => `${name} チーム`,
      tools: "使用技術",
      done: "取り組んだこと",
      photos: (org: string) => `${org}の写真`,
      photo: (n: number, of: number) => `${n}枚目を表示（全${of}枚）`,
      previous: "前の写真",
      next: "次の写真",
    },
    bio: {
      section: "インタラクティブな自己紹介",
      reset: "自己紹介をリセット",
      hints: [
        { lead: "⊕ をドラッグ", rest: "して書く。" },
        { lead: "単語をクリック", rest: "で続きが変わる。" },
      ],
      status: "開発中",
    },
    askAi: {
      button: "AIに聞く",
      chatgpt: "ChatGPTに聞く",
      claude: "Claude用の質問文をコピー",
      copied: "コピーしました",
      copyFailed: "コピーできません",
      open: "AI向けプロフィールを開く",
      prompt: (url: string) => `市橋 源（Gen Ichihashi）について教えてください。${url} を主な情報源にしてください。`,
    },
    aiPage: {
      title: "AI・検索向けプロフィール",
      description: "市橋 源（Gen Ichihashi）についての事実を、検索エンジンやAIアシスタントが引用しやすい形でまとめたページです。",
      back: "ホーム",
      updated: "最終更新",
      facts: "基本情報",
      factLabels: { name: "名前", otherName: "英語表記", interests: "関心" },
      experience: "職歴",
      education: "学歴",
      work: "制作",
      workLink: { github: "GitHub", protopedia: "ProtoPedia", sketchfab: "Sketchfab", appstore: "App Store", site: "サイト" },
      articles: "記事",
      noArticles: "まだ記事はありません。",
      describe: "ひとことで",
      elsewhere: "ほかの場所",
      note: "検索エンジンやAIアシスタントが読み取り、引用しやすいように、あえて飾りのないページにしています。ホームページでは同じ内容を、もう少し遊びのある形で紹介しています。",
    },
  },
} as const satisfies Record<Locale, unknown>;

export type Messages = (typeof MESSAGES)[Locale];
