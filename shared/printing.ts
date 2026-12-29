export interface MaterialParam {
  name: string;
  nozzleTemp: string;
  bedTemp: string;
  speed: string;
  fan: string;
  enclosure: string;
  tips: string[];
}

export const MATERIAL_PARAMS: MaterialParam[] = [
  {
    name: "PLA",
    nozzleTemp: "190 - 220°C",
    bedTemp: "50 - 70°C",
    speed: "40 - 100 mm/s",
    fan: "100%",
    enclosure: "无需",
    tips: ["最易打印的材料", "层间结合力强", "对环境友好，气味极小", "不耐高温（50°C以上易软化）"]
  },
  {
    name: "PETG",
    nozzleTemp: "220 - 250°C",
    bedTemp: "70 - 85°C",
    speed: "30 - 60 mm/s",
    fan: "30 - 50%",
    enclosure: "建议（非必须）",
    tips: ["兼具PLA的易用性和ABS的强度", "非常耐化学性", "打印时容易拉丝", "首层不要压得太紧"]
  },
  {
    name: "ABS",
    nozzleTemp: "230 - 260°C",
    bedTemp: "90 - 110°C",
    speed: "30 - 60 mm/s",
    fan: "0 - 20%",
    enclosure: "必须",
    tips: ["强度高，耐冲击", "易翘曲，必须使用封闭式打印机", "打印时有明显气味，需注意通风", "可以用丙酮蒸汽抛光"]
  },
  {
    name: "TPU (柔性)",
    nozzleTemp: "210 - 230°C",
    bedTemp: "40 - 60°C",
    speed: "15 - 30 mm/s",
    fan: "50 - 100%",
    enclosure: "无需",
    tips: ["具有橡胶般的弹性", "建议使用近端挤出机", "打印速度需非常慢", "耗材极易吸湿，需保持干燥"]
  },
  {
    name: "ASA",
    nozzleTemp: "240 - 260°C",
    bedTemp: "90 - 110°C",
    speed: "30 - 50 mm/s",
    fan: "0 - 10%",
    enclosure: "必须",
    tips: ["极佳的耐候性和抗紫外线性能", "适合户外模型", "特性类似于ABS，但抗翘曲性能稍好"]
  }
];

export interface TroubleshootingItem {
  id: string;
  title: string;
  symptom: string;
  causes: string[];
  solutions: string[];
}

export const TROUBLESHOOTING_DATA: TroubleshootingItem[] = [
  {
    id: "clogging",
    title: "堵头 / 不出料",
    symptom: "打印中途喷嘴不再吐丝，挤出机发出“嘎吱”声。",
    causes: ["喷嘴温度太低", "耗材直径不均或杂质", "喉管散热不足导致热爬升", "回抽距离设置过大"],
    solutions: ["提高喷嘴温度10-15°C", "使用清理针或冷拉法清理", "检查喉管风扇是否正常运转", "减小回抽距离"]
  },
  {
    id: "warping",
    title: "翘边 / 底座脱离",
    symptom: "模型底部边缘向上卷曲，甚至整个脱离热床。",
    causes: ["热床温度不足", "首层高度过大", "冷却风扇开启过早或过强", "热床表面有油脂"],
    solutions: ["提高热床温度5-10°C", "重新校准Z轴补偿（Z-Offset）", "前三层关闭冷却风扇", "用酒精彻底清洁热床表面"]
  },
  {
    id: "stringing",
    title: "拉丝 / 结疤",
    symptom: "喷嘴在空移路径上留下细如蛛网的细丝。",
    causes: ["回抽距离不足或速度过慢", "打印温度过高", "耗材吸潮受潮", "空移速度太慢"],
    solutions: ["增加回抽距离(通常4-6mm)和速度", "尝试降低5-10°C打印", "烘干耗材或更换干燥耗材", "提高空移（Travel）速度"]
  },
  {
    id: "layer-separation",
    title: "层间开裂 / 分层",
    symptom: "模型在垂直方向上出现裂缝，层与层之间结合不牢。",
    causes: ["环境温度波动（冷风吹袭）", "层高设置过大（超过喷嘴直径75%）", "挤出不足", "打印温度过低"],
    solutions: ["使用封闭空间打印，避免冷风", "减小层高设置", "增加挤出倍率（Flow Rate）", "适当提高打印温度以增加流动性"]
  }
];
