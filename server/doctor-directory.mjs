const expertLibraryGroups = [
  "老年健康科普",
  "眼底病与白内障健康科普",
  "头颈甲状腺外科科普",
  "乳腺外科科普",
  "肿瘤防治科普",
  "心理健康科普",
  "结核病防治科普",
  "艾滋病防治科普",
  "免疫规划科普",
  "控烟科普",
  "妇女保健科普",
  "儿童保健科普",
  "口腔保健科普",
  "中医保健科普",
  "慢病（体重）管理科普",
  "视觉健康科普",
  "慢性心血管疾病管理科普",
  "颈肩腰腿病科普",
  "肿瘤与营养科普",
  "骨科健康科普",
  "皮肤病与医学美容科普",
  "呼吸健康科普",
  "护理科普",
  "运动促进健康科普",
];

const groupOrder = new Map(expertLibraryGroups.map((group, index) => [group, index]));
const featuredDoctors = ["tang-jinsong", "xiong-dajing"];

// 这些已发布档案早于分库标签上线，归属按省级分库名单和项目清单核对。
const legacyGroups = new Map([
  ["chen-jinbiao", "肿瘤防治科普"],
  ["luo-jun", "肿瘤防治科普"],
  ["ye-jianming", "肿瘤防治科普"],
  ["yu-wen", "心理健康科普"],
  ["tong-jinyi", "妇女保健科普"],
  ["yan-chunxiao", "妇女保健科普"],
  ["fu-junfen", "儿童保健科普"],
  ["chen-zhiling", "中医保健科普"],
  ["gong-wenbo", "慢病（体重）管理科普"],
  ["wu-yuqin", "慢病（体重）管理科普"],
  ["yu-weihua", "慢病（体重）管理科普"],
  ["zheng-xin", "骨科健康科普"],
  ["zhou-yong", "呼吸健康科普"],
]);

function directoryRank(doctor) {
  const featured = featuredDoctors.indexOf(doctor.slug);
  if (featured !== -1) return featured - featuredDoctors.length;

  for (const topic of Array.isArray(doctor.topics) ? doctor.topics : []) {
    if (typeof topic !== "string") continue;
    const group = topic.trim().replace(/^\d{2}\s*/, "").replace(/分库$/, "");
    const rank = groupOrder.get(group);
    if (rank !== undefined) return rank;
  }
  return groupOrder.get(legacyGroups.get(doctor.slug)) ?? groupOrder.size;
}

export function orderDoctorDirectory(doctors) {
  return doctors.toSorted((left, right) => directoryRank(left) - directoryRank(right));
}
