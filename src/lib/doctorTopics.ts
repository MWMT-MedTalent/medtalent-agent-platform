export const doctorTopics = [
  { key: "child", label: "儿童健康", pattern: /儿童|儿科|小儿|婴幼儿|新生儿|生长发育/ },
  { key: "endocrine", label: "内分泌", pattern: /内分泌|糖尿病|血糖|甲状腺|代谢|肥胖|体重管理|减重/ },
  { key: "ent", label: "耳鼻喉", pattern: /耳鼻喉|耳鼻咽喉|鼻炎|鼻窦|听力|耳鸣|腺样体/ },
  { key: "respiratory", label: "呼吸健康", pattern: /呼吸|肺|哮喘|咳嗽/ },
  { key: "oncology", label: "肿瘤科普", pattern: /肿瘤|癌|放疗|化疗/ },
  { key: "digestive", label: "消化健康", pattern: /消化|胃|肠|肝胆|胆囊|肝癌|肝炎|肝硬化/ },
  { key: "women", label: "女性健康", pattern: /女性|妇科|妇产|生殖|月经|不孕|备孕|卵巢|围绝经/ },
  { key: "mental", label: "心理健康", pattern: /精神|心理|情绪|认知|焦虑|抑郁|失眠|睡眠障碍|压力管理/ },
] as const;

export type TopicKey = "all" | (typeof doctorTopics)[number]["key"];

type TopicProfile = {
  department: string;
  specialty: string;
  topics: readonly string[];
};

export function matchesDoctorTopic(doctor: TopicProfile, topicKey: TopicKey): boolean {
  if (topicKey === "all") return true;
  const topic = doctorTopics.find(({ key }) => key === topicKey);
  // Match published areas of focus; names, hospitals and promotional copy do not define a specialty.
  // A doctor may cover multiple topics, such as both children's health and endocrinology.
  return topic?.pattern.test([doctor.department, doctor.specialty, ...doctor.topics].join(" ")) ?? false;
}

// 依照已发布档案的省级科普分库归属，配置按专科浏览的上线范围。
// 页面与实时目录按 slug 匹配，档案和科普内容仍从原有医生接口读取。
export const specialtyDirectoryGroups: readonly { key: string; label: string; slugs: readonly string[] }[] = [
  { key: "senior-health", label: "老年健康科普", slugs: [
    "chen-xinyu-basic",
    "chen-xujiao-basic",
    "peng-fang-basic",
    "gu-haifeng-basic",
  ] },
  { key: "fundus-cataract", label: "眼底病与白内障健康科普", slugs: [
    "tong-jianping-basic",
    "chen-zhiqing-basic",
    "mao-jianbo-basic",
    "zheng-haihua-basic",
  ] },
  { key: "head-neck-thyroid", label: "头颈甲状腺外科科普", slugs: [
    "shang-jinbiao-basic",
    "wu-yijun-basic",
    "meng-liwei-basic",
    "wang-ping-basic",
  ] },
  { key: "breast-surgery", label: "乳腺外科科普", slugs: [
    "sun-kewang-basic",
    "lv-zhenye-basic",
    "meng-xuli-basic",
    "yu-xingfei-basic",
    "tao-sifeng-basic",
  ] },
  { key: "cancer-prevention", label: "肿瘤防治科普", slugs: [
    "jiang-hao-basic",
    "wu-zhibing-basic",
    "wu-guoqing-basic",
    "wei-nan-basic",
    "miao-lei-basic",
  ] },
  { key: "mental-health", label: "心理健康科普", slugs: [
    "wang-heqiu-basic",
    "xu-songquan-basic",
    "jiang-bo-basic",
    "ren-zhibin-basic",
  ] },
  { key: "tuberculosis", label: "结核病防治科普", slugs: [
    "chen-bin-basic",
    "chen-yuanyuan-basic",
    "li-qingchun-basic",
    "huang-yinyan-basic",
  ] },
  { key: "hiv-prevention", label: "艾滋病防治科普", slugs: [
    "chai-chengliang-basic",
    "xu-lijun-basic",
    "wang-hong-basic",
    "shi-yue-basic",
  ] },
  { key: "tobacco-control", label: "控烟科普", slugs: [
    "xu-yue-basic",
    "wu-qingqing-basic",
    "lv-qiaohong-basic",
    "chen-heni-basic",
  ] },
  { key: "womens-health", label: "妇女保健科普", slugs: [
    "tong-jinyi",
    "yan-chunxiao",
    "cheng-xiaodong-basic",
    "luo-qiong-basic",
    "wen-hong-basic",
    "zhang-runju-basic",
    "niu-zheng-basic",
  ] },
  { key: "child-health", label: "儿童保健科普", slugs: [
    "fu-junfen",
    "wu-lingling-basic",
    "chen-zhenjie-basic",
    "ye-sheng-basic",
    "zhu-linfeng-basic",
    "ji-chai",
  ] },
  { key: "oral-health", label: "口腔保健科普", slugs: [
    "zhu-fudong-basic",
    "zhu-haihua-basic",
    "chen-zhuo-basic",
    "li-zhiyong-basic",
  ] },
  { key: "tcm", label: "中医保健科普", slugs: [
    "he-qiang-basic",
    "gao-xiangfu-basic",
    "huang-shuwei-basic",
    "yang-junchao-basic",
    "ji-yunxi",
  ] },
  { key: "weight-management", label: "慢病（体重）管理科普", slugs: [
    "yu-weihua",
    "xu-lei-basic",
    "duan-yue-basic",
    "han-chao-basic",
    "wang-lili-basic",
    "he-xiaoming",
  ] },
  { key: "endocrine-metabolic", label: "内分泌与代谢科普", slugs: [
    "chen-jun",
  ] },
  { key: "visual-health", label: "视觉健康科普", slugs: [
    "hou-lijie-basic",
    "zhao-hailan-basic",
    "yu-jie-basic",
    "yuan-jianshu-basic",
  ] },
  { key: "cardiovascular-health", label: "慢性心血管疾病管理科普", slugs: [
    "yue-guihua",
  ] },
  { key: "spine-pain", label: "颈肩腰腿病科普", slugs: [
    "shen-hao-basic",
    "guo-rubao-basic",
    "tang-jing-basic",
    "zhan-yunzhong-basic",
  ] },
  { key: "anesthesia-pain", label: "麻醉与疼痛科普", slugs: [
    "yang-yibin",
  ] },
  { key: "cancer-nutrition", label: "肿瘤与营养科普", slugs: [
    "shen-xian-basic",
    "dong-qiantong-basic",
    "xu-chang-basic",
    "su-huafang-basic",
  ] },
  { key: "orthopedics", label: "骨科健康科普", slugs: [
    "zhang-jingdong-basic",
    "li-yuan-basic",
    "pan-xiaoyun-basic",
    "xue-xinghe-basic",
  ] },
  { key: "skin-health", label: "皮肤病与医学美容科普", slugs: [
    "li-dan-basic",
    "shi-lei-basic",
    "yu-zhongyi-basic",
    "zhu-lu-basic",
  ] },
  { key: "respiratory-health", label: "呼吸健康科普", slugs: [
    "ying-kejing-basic",
    "ge-huiqing-basic",
    "feng-lijun-basic",
    "wang-yingshuo-basic",
  ] },
  { key: "community-health", label: "社区健康科普", slugs: [
    "xu-jiangming",
  ] },
];
