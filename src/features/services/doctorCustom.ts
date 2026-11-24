// 每位医生的差异化内容只改这个文件；页面和流程统一。
import type { XiongPanel } from "./xiongDajing.ts";
import { xiongAcademicNotice, xiongAgentName, xiongBoundary, xiongIdentity, xiongKnowledgeGroups, xiongPending, xiongReviewNote, xiongSources } from "./xiongDajing.ts";
import { doctorExperiences, type DoctorExperience } from "../../catalog/doctorExperience.ts";
import type { PublishedContent } from "../../hooks/useDoctorDirectory";
// 模块位置固定：医生只用 off 关掉不要的功能，不能挪位置；要新增模块走定制开发。
import { chenArticleDetails, type ArticleDetail } from "./chenEducation.ts";

export type DoctorVideo = { title: string; url: string; platform: string; keywords: string[] };
export type DoctorBio = {
  department: string;
  specialty: string;
  topics: string[];
  tags: string[];
  bookingDepartments: { campus: string; department: string; hospital?: string }[];
  career: string;
  academic: string[];
  achievements: string[];
  clinics: { campus: string; times: string[]; image?: string }[];
};
export type DoctorMaterial = { title: string; source: string; note?: string };
export type DoctorCustom = {
  theme?: DoctorExperience["theme"];
  serviceDetails?: Record<string, PublishedContent & { question?: string; panel?: XiongPanel; related?: string[]; basis?: string; sourceLine?: string; figures?: { src: string; alt: string; caption: string }[] }>;
  noticeLines?: string[];
  unifiedTemplate?: boolean;
  materials?: DoctorMaterial[];
  featureGroups: { title: string; description?: string; items: string[] }[];
  off: string[];
  videos: DoctorVideo[];
  videoPlaceholders?: string[];
  servicesIntro?: string;
  introPhoto?: string;
  bio?: DoctorBio;
  expertSections: { title: string; body: string }[];
  articleDetails?: Record<string, ArticleDetail>;
};

const pending = "待医生提供";

export const doctorCustoms: Record<string, DoctorCustom> = {
  "xiong-dajing": {
    introPhoto: "/assets/doctors/portraits/xiong-dajing.jpg",
    theme: { accent: "#2F5553", accentStrong: "#2F5553", accentRgb: "47, 85, 83", surface: "#FFFCF6", canvas: "#F6F1E7", ink: "#2B2A28" },
    servicesIntro: "鼻病与情志研究的理论渊源与辨治心法；方药内容为文献所载，请勿据此自行用药。",
    featureGroups: xiongKnowledgeGroups.map(({ items, ...group }) => ({ ...group, items: items.map(item => item.title) })),
    // off 同时控制模板组件和服务入口，不为知识传承另设页面或导航。
    off: ["神经免疫调节", "records", "assessments", "wellness", "voice", "me", "量表自评", "量表测试", "睡眠日记", "用药记录", "戒烟管理", "复诊开方", "门诊指引", "就诊准备", "家属照护", "今日心境", "预约挂号", "病友信息", "人工咨询", "报告解读", "检查报告解读", "情绪预警", "放松训练", "放松练习", "练习打卡", "报告查询", "留言咨询", "更多服务"],
    videos: [],
    serviceDetails: Object.fromEntries(xiongKnowledgeGroups.flatMap((group, groupIndex) => group.items.map((item, index) => [item.title, {
      id: `xiong-${groupIndex}-${index}`, type: "article" as const, title: item.title,
      ...("question" in item ? { question: item.question } : {}),
      ...(item.figures ? { figures: item.figures } : {}),
      ...(item.panel ? { panel: item.panel } : {}),
      ...(item.related ? { related: item.related } : {}),
      ...(item.basis ? { basis: item.basis } : {}),
      ...(["特色方药", "核心用药"].includes(group.title) && item.sources.length ? { sourceLine: item.sources.join("；") } : {}),
      body: [group.description, item.body, "note" in item ? item.note : "", item.sources.length ? `依据：\n${item.sources.join("\n")}` : ""].filter(Boolean).join("\n\n"),
    }]))),
    noticeLines: [`本智能体用于鼻病与情志的学术学习与传承。回复由人工智能生成。`, xiongAcademicNotice, "可讲文献所载内容并标出处；不给剂量，不判断个人病情，不能据此自行用药。", "问诊记录保存在本设备；上传的语音和照片由本平台服务器整理。", "如需心理支持，可拨打全国统一心理援助热线 12356；如可能立即伤害自己或出现身体急症，请立即拨打 120 或前往急诊。"],
    expertSections: [
      { title: "智能体名称", body: xiongAgentName },
      { title: "身份", body: xiongIdentity },
      { title: "传承", body: `2025-10-31 全国名中医传承工作站在杭州市中医院丁桥院区揭牌。陈志凌主任等三位弟子拜师。出处：${xiongSources.station}` },
      { title: "使用说明", body: xiongBoundary },
    ],
  },
  "tang-jinsong": {
    unifiedTemplate: true,
    servicesIntro: "了解怎么照顾自己，把就诊前的准备做好。",
    featureGroups: [
      { title: "心理健康支持", items: ["今日心境", "健康宣教", "家属照护"] },
      { title: "症状自评与记录", items: ["量表自评", "睡眠日记"] },
      { title: "院外健康管理", items: ["放松训练", "用药记录", "戒烟管理"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "复诊开方", "更多服务"] },
    ],
    // 复诊开方先关（本人 11-02 定）；入口按医生定制。智能体不替代医生开处方。
    off: ["复诊开方"],
    // 只放医生本人账号或公司数字人的真实视频链接，没有就留空，页面不显示。
    // 本地 mp4 只用于本机演示，文件不进补丁；上线换成正式播放地址。
    videos: [{ title: "什么是精神分裂症", url: "", platform: "邵逸夫医院 唐劲松", keywords: ["精神分裂症"] }],
    videoPlaceholders: ["失眠时可以先做什么", "怎样陪伴情绪低落的家人"],
    // 照片来自本人 11-02 提供的医生简介图，授权待确认；2026-11-06 本人要求恢复显示。
    introPhoto: "/assets/doctors/portraits/tang-jinsong-intro.jpeg",
    // 文字转录自本人 11-02 提供的医生简介图和挂号页截图，未经医生核对，上线前必须核对。
    bio: {
      department: "精神卫生科",
      specialty: "擅长处理各类精神科疾病和心理问题，尤其擅长精神分裂症、双相障碍、抑郁症、焦虑障碍、睡眠障碍、认知障碍和成瘾行为等的诊治和心理干预。",
      topics: ["睡眠障碍", "抑郁症", "焦虑障碍"],
      tags: ["博士生导师 · 研究员 · 主任医师", "精神卫生科副主任"],
      career: "毕业于中南大学湘雅医学院，先后获医学学士、硕士和博士学位，美国芝加哥大学联合培养博士研究生，美国加州大学洛杉矶博士后，美国国立精神卫生研究所、霍普金斯大学访问学者。2008年-2019年在中南大学湘雅二医院精神科工作，湖南省高层次医学人才“225”工程精神病学学科带头人。2019年入职浙江大学，聘为浙江大学“百人计划(临床医学)”研究员。入选中国精神医学杰出青年医师，浙江省高层次浙江省卫生创新人才。",
      academic: [
        "中华医学会精神医学分会精准医学研究协作组副组长",
        "中国神经科学学会学习记忆基础与临床分会委员",
        "中华医学会精神医学分会精神分裂症研究协作组委员",
        "浙江省预防医学会精神卫生专业委员会副主任委员",
        "中国药物滥用防治协会烟草依赖与戒烟分会副主任委员",
        "中国研究型医院学会神经再生与修复专业委员会神经影像与再生学组副组长",
        "Nature 集团 Scientific Reports 杂志编委",
        "Journal of Psychiatry and Brain Science 执行主编",
        "Frontiers in Psychiatry Associate Editor",
        "药物不良反应杂志编委",
        "中华精神科杂志编委",
      ],
      achievements: ["主持国家重点研发计划 1 项", "国家自然科学基金 5 项", "发表论文 80 余篇", "国家专利 2 项"],
      bookingDepartments: [
        { campus: "庆春院区", department: "精神卫生科（名医）" },
        { campus: "钱塘院区", department: "精神卫生科（名医）(钱塘)" },
        { campus: "钱塘院区", department: "精神卫生科(钱塘)" },
        { campus: "绍兴院区", department: "精神卫生科（名医）(绍兴)" },
      ],
      clinics: [
        { campus: "钱塘院区", times: ["专家门诊 周二上午", "名医门诊 周二下午"] },
        { campus: "绍兴院区", times: ["名医门诊 周一、周四上午"] },
        { campus: "庆春院区", times: [] },
      ],
    },
    expertSections: [{ title: "团队简介", body: pending }, { title: "获奖荣誉", body: pending }],
  },
  "chen-zhiling": {
    unifiedTemplate: true,
    servicesIntro: "了解耳鼻喉健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "耳鼻喉健康支持", items: ["科普宣教", "症状记录", "资料库"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    // 公开外链（有来医生平台），只跳转不嵌入；使用授权待确认。
    videos: [
      { title: "内耳眩晕看什么科", url: "https://m.youlai.cn/video/article/294664.html", platform: "有来医生 · 陈志凌", keywords: ["眩晕", "头晕"] },
      { title: "内耳眩晕应该注意什么", url: "https://m.youlai.cn/video/article/294670.html", platform: "有来医生 · 陈志凌", keywords: ["眩晕", "头晕"] },
    ],
    videoPlaceholders: ["孩子鼻塞打鼾要注意什么", "突然听力下降为什么要尽快就诊"],
    articleDetails: chenArticleDetails,
    // 文字来自申报材料和公开资料核查（2026-11-03），未经医生核对；照片来自公开网页，授权待确认。
    introPhoto: "/assets/doctors/portraits/chen-zhiling.jpg",
    bio: {
      department: "耳鼻咽喉科",
      specialty: "耳鼻喉科综合诊疗，擅长范围含突发性耳聋、眩晕、耳石症、梅尼埃病等，并开展变应性鼻炎的中西医结合诊治。",
      topics: ["儿童鼻炎", "腺样体", "耳鸣眩晕", "鼻窦炎"],
      tags: ["主任医师", "杭州市中医院耳鼻咽喉科主任"],
      career: "2005 年起在杭州市中医院从事耳鼻咽喉科临床工作。",
      academic: [],
      achievements: [],
      // 医院有武林、丁桥两院区；陈主任当前坐诊院区和排班未核到，不写。
      bookingDepartments: [{ campus: "杭州市中医院", department: "耳鼻喉科" }],
      clinics: [{ campus: "杭州市中医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
    materials: [
      { title: "突发性聋诊断和治疗指南（2026 实践版）", source: "中华耳鼻咽喉头颈外科杂志，2026，61(4):331-340" },
      { title: "梅尼埃病诊断和治疗指南（2017）", source: "中华耳鼻咽喉头颈外科杂志，2017，52(3):167-172" },
      { title: "眩晕诊治多学科专家共识", source: "中华神经科杂志，2017，50(11):805-812" },
      { title: "中成药治疗眩晕相关疾病临床应用指南（2022 年）", source: "中国中西医结合杂志，2023，43(10):1157-1166" },
      { title: "良性阵发性位置性眩晕手法复位并发耳石异常移位的临床分析", source: "陈志凌，等. 中国耳鼻咽喉头颈外科，2016，23(12):691-695" },
      { title: "变应性鼻炎的指南解读与中西医结合诊治", source: "陈志凌，杭州市中医院耳鼻咽喉科讲稿，2026 年 6 月" },
      { title: "梅尼埃病诊疗指南解读", source: "陈志凌提供的讲解资料" },
    ],
  },
  "zhou-yong": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    // 暂无医生本人视频：留空，不放链接（11-18 本人定）。
    videos: [],
    // 文字转录自邵逸夫医院官网专家页（桌面《周勇个人简介（引用30）.pdf》），未经医生核对；照片来自官网，授权待确认。
    introPhoto: "/assets/doctors/portraits/zhou-yong.jpg",
    bio: {
      department: "呼吸与危重症医学科",
      specialty: "擅长慢阻肺、过敏性疾病与哮喘、呼吸康复、戒烟、睡眠医学、肺结节和肺癌呼吸介入诊疗。",
      topics: ["慢阻肺", "哮喘", "戒烟", "肺结节"],
      tags: ["主任医师", "呼吸与危重症医学科"],
      career: "2001年毕业于浙江大学医学院，后在浙江大学医学院获得呼吸病学硕士学位，在美国加州大学旧金山分校接受培训。主要从事慢阻肺、过敏性疾病与哮喘、肺康复、戒烟、睡眠医学、肺结节和肺癌呼吸介入诊疗的临床、科研、教学工作。主持或参与多项国家级及省级医学课题研究，发表了专业论文数十篇，获多项发明专利。",
      academic: ["浙江省医学会变态反应学分会副主委", "浙江省康复医学会呼吸康复专委会副主委", "中国药物滥用防治协会烟草依赖与戒烟分会常委", "美国胸科医师学会 FELLOW（FCCP）"],
      achievements: [],
      bookingDepartments: [],
      clinics: [{"campus": "庆春院区、大运河院区", "times": ["院区和时间请以医院当日预约页面为准"]}],
    },
    expertSections: [],
  },
  "chen-jinbiao": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/assets/doctors/portraits/chen-jinbiao.png",
    bio: {
      department: "肿瘤科",
      specialty: "实体肿瘤综合治疗与康复支持",
      topics: ["肺癌", "肝癌", "消化道肿瘤", "康复营养"],
      tags: ["肿瘤科"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "杭州市西溪医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "lin-jinfang": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/assets/doctors/portraits/lin-jinfang.jpg",
    bio: {
      department: "妇科内分泌与不孕症",
      specialty: "女性生殖内分泌与全生命周期健康",
      topics: ["多囊卵巢", "月经管理", "科学备孕", "围绝经期"],
      tags: ["妇科内分泌与不孕症"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "上海计生所医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "wu-yuqin": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/assets/doctors/portraits/wu-yuqin.png",
    bio: {
      department: "生活方式医学门诊",
      specialty: "体重管理与慢病生活方式干预",
      topics: ["科学减重", "饮食记录", "运动处方", "慢病管理"],
      tags: ["生活方式医学门诊"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "浙江中医药大学附属第二医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "luo-jun": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/assets/doctors/portraits/luo-jun-avatar.jpg",
    bio: {
      department: "介入治疗科",
      specialty: "肝胆肿瘤微创介入治疗",
      topics: ["肝癌介入", "肿瘤消融", "粒子植入", "术后随访"],
      tags: ["介入治疗科"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "中国科学院大学附属肿瘤医院（浙江省肿瘤医院）", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "yu-wen": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/assets/doctors/portraits/yu-wen-user-web.jpg",
    bio: {
      department: "精神卫生科",
      specialty: "睡眠、情绪与认知健康",
      topics: ["睡眠障碍", "焦虑抑郁", "认知健康", "压力管理"],
      tags: ["精神卫生科"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "浙江省人民医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "ye-jianming": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/media/avatars/3c830d8d77857ad01e85d529",
    bio: {
      department: "心胸外科",
      specialty: "肺结节、胸部影像与胸外科就诊准备",
      topics: ["肺结节", "胸部影像", "胸外科就诊"],
      tags: ["心胸外科"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "杭州市第一人民医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "tong-jinyi": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/media/avatars/f9542d2f9015c8136b8d4293",
    bio: {
      department: "妇科",
      specialty: "妇科疑难疾病、妇科肿瘤与微创诊疗科普",
      topics: ["妇科就诊", "妇科肿瘤", "妇科微创"],
      tags: ["妇科"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "杭州市第一人民医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "yan-chunxiao": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/media/avatars/dcb21dc4a0ccad6c1d30c740",
    bio: {
      department: "妇科",
      specialty: "宫颈筛查、宫腔疾病与月经异常科普",
      topics: ["宫颈筛查", "宫腔疾病", "月经健康"],
      tags: ["妇科"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "浙江大学医学院附属第二医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
  "zheng-xin": {
    unifiedTemplate: true,
    servicesIntro: "了解健康知识，把就诊前的准备做好。",
    featureGroups: [
      { title: "健康支持", items: ["科普宣教", "症状记录"] },
      { title: "门诊服务", items: ["就诊准备", "门诊指引", "留言咨询", "更多服务"] },
    ],
    off: [],
    videos: [],
    // 11-19：只用后台已有字段（医院、科室、擅长、话题、头像）；官网未查到个人页，职称、经历、门诊不写，未经医生核对。
    introPhoto: "/media/avatars/d480b5aa100f084f393ef2ab",
    bio: {
      department: "骨科（足踝方向）",
      specialty: "足踝常见问题、运动损伤与康复就诊准备",
      topics: ["足踝健康", "踝扭伤", "运动损伤"],
      tags: ["骨科（足踝方向）"],
      career: "执业经历以医院官网公布为准。",
      academic: [],
      achievements: [],
      bookingDepartments: [],
      clinics: [{ campus: "台州市立医院", times: ["院区和时间请以医院当日预约页面为准"] }],
    },
    expertSections: [],
  },
};

export const enabledGroups = (custom: DoctorCustom) => custom.featureGroups
  .map(group => ({ ...group, items: group.items.filter(item => !custom.off.includes(item)) }))
  .filter(group => group.items.length > 0);

export const noticeLines = [
  "本智能体围绕医生专业方向提供健康科普，回复由人工智能生成，并非医生本人回复，内容可能存在错误或遗漏。",
  "可用于了解健康知识、整理日常记录、准备就诊问题，不能替代面诊、诊断或处方。",
  "如需心理支持，可拨打全国统一心理援助热线 12356；如可能立即伤害自己或出现身体急症，请立即拨打 120 或前往急诊。",
];

type DoctorPageProfile = { slug: string; builder?: unknown; portrait?: string };

// 已发布通用页按档案标识启用统一布局，内容由对应医生的公开档案提供。
const publishedProfileLayoutSlugs = new Set([
  "chai-chengliang-basic",
  "chen-bin-basic",
  "chen-heni-basic",
  "chen-jun",
  "chen-xinyu-basic",
  "chen-xujiao-basic",
  "chen-yuanyuan-basic",
  "chen-zhenjie-basic",
  "chen-zhiqing-basic",
  "chen-zhuo-basic",
  "cheng-xiaodong-basic",
  "dong-qiantong-basic",
  "duan-yue-basic",
  "feng-lijun-basic",
  "gao-xiangfu-basic",
  "ge-huiqing-basic",
  "gu-haifeng-basic",
  "guo-rubao-basic",
  "han-chao-basic",
  "he-qiang-basic",
  "he-xiaoming",
  "hou-lijie-basic",
  "huang-shuwei-basic",
  "huang-yinyan-basic",
  "ji-chai",
  "ji-yunxi",
  "jiang-bo-basic",
  "jiang-hao-basic",
  "li-dan-basic",
  "li-qingchun-basic",
  "li-yuan-basic",
  "li-zhiyong-basic",
  "luo-qiong-basic",
  "lv-qiaohong-basic",
  "lv-zhenye-basic",
  "mao-jianbo-basic",
  "meng-liwei-basic",
  "meng-xuli-basic",
  "miao-lei-basic",
  "niu-zheng-basic",
  "pan-xiaoyun-basic",
  "peng-fang-basic",
  "ren-zhibin-basic",
  "shang-jinbiao-basic",
  "shen-hao-basic",
  "shen-xian-basic",
  "shi-lei-basic",
  "shi-yue-basic",
  "su-huafang-basic",
  "sun-kewang-basic",
  "tang-jing-basic",
  "tao-sifeng-basic",
  "tong-jianping-basic",
  "wang-heqiu-basic",
  "wang-hong-basic",
  "wang-lili-basic",
  "wang-ping-basic",
  "wang-yingshuo-basic",
  "wei-nan-basic",
  "wen-hong-basic",
  "wu-guoqing-basic",
  "wu-lingling-basic",
  "wu-qingqing-basic",
  "wu-yijun-basic",
  "wu-zhibing-basic",
  "xu-chang-basic",
  "xu-jiangming",
  "xu-lei-basic",
  "xu-lijun-basic",
  "xu-songquan-basic",
  "xu-wenbin-basic",
  "xu-yue-basic",
  "xue-xinghe-basic",
  "yang-junchao-basic",
  "yang-yibin",
  "ye-sheng-basic",
  "ying-kejing-basic",
  "yu-jie-basic",
  "yu-xingfei-basic",
  "yu-zhongyi-basic",
  "yuan-jianshu-basic",
  "yue-guihua",
  "zhan-yunzhong-basic",
  "zhang-jingdong-basic",
  "zhang-runju-basic",
  "zhao-hailan-basic",
  "zheng-haihua-basic",
  "zhu-fudong-basic",
  "zhu-haihua-basic",
  "zhu-linfeng-basic",
  "zhu-lu-basic",
]);

const publishedProfileFeatureGroups: DoctorCustom["featureGroups"] = [
  { title: "健康支持", items: ["科普宣教", "症状记录"] },
  { title: "门诊服务", items: ["就诊准备", "更多服务"] },
];

export const usesUnifiedTemplate = (doctor: DoctorPageProfile) => !doctor.builder && doctorCustoms[doctor.slug]?.unifiedTemplate === true;

export const usesPublishedProfileLayout = (doctor: DoctorPageProfile) =>
  !doctor.builder && !doctorCustoms[doctor.slug] && publishedProfileLayoutSlugs.has(doctor.slug);

export const usesUnifiedPageLayout = (doctor: DoctorPageProfile) =>
  usesUnifiedTemplate(doctor) || usesPublishedProfileLayout(doctor);

export function getDoctorPageCustom(doctor: DoctorPageProfile): DoctorCustom | undefined {
  const custom = doctorCustoms[doctor.slug];
  if (custom || !usesPublishedProfileLayout(doctor)) return custom;
  return {
    featureGroups: publishedProfileFeatureGroups,
    off: [],
    videos: [],
    introPhoto: doctor.portrait,
    expertSections: [],
  };
}
