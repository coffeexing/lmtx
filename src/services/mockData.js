/**
 * Mock Data Service
 * 模拟大连近海网箱养殖监控平台数据
 */

// 海洋环境监测站数据
export function getOceanStations() {
  return [
    {
      id: 'station-001',
      name: '1 号监测机器人',
      type: '监测机器人',
      location: 'A 区东北角',
      lat: 38.9147,
      lng: 121.6441,
      status: 'normal',
      data: {
        temperature: 14.2,
        salinity: 30.5,
        DO: 7.8,
        pH: 8.1,
        ORP: 320,
        turbidity: 3.2,
        chlorophyll: 5.8,
        flowSpeed: 0.35,
        flowDirection: 'NE',
        waveHeight: 0.8,
        visibility: 2.5
      },
      updateTime: new Date().toISOString()
    },
    {
      id: 'station-002',
      name: '2 号监测机器人',
      type: '监测机器人',
      location: 'B 区西南角',
      lat: 38.9127,
      lng: 121.6421,
      status: 'warning',
      data: {
        temperature: 15.1,
        salinity: 29.8,
        DO: 5.2,
        pH: 7.9,
        ORP: 280,
        turbidity: 8.5,
        chlorophyll: 12.3,
        flowSpeed: 0.42,
        flowDirection: 'E',
        waveHeight: 1.0,
        visibility: 1.8
      },
      updateTime: new Date().toISOString()
    },
    {
      id: 'cage-sensor-001',
      name: '3 号监测机器人',
      type: '监测机器人',
      location: 'A 区 -01 号网箱',
      lat: 38.9137,
      lng: 121.6431,
      status: 'normal',
      data: {
        temperature: 14.5,
        salinity: 30.2,
        DO: 7.5,
        pH: 8.0,
        ORP: 310,
        turbidity: 4.1,
        chlorophyll: 6.2
      },
      updateTime: new Date().toISOString()
    },
    {
      id: 'cage-sensor-002',
      name: '5 号监测机器人',
      type: '监测机器人',
      location: 'B 区 -05 号网箱',
      lat: 38.9117,
      lng: 121.6411,
      status: 'alert',
      data: {
        temperature: 16.2,
        salinity: 28.5,
        DO: 4.2,
        pH: 7.6,
        ORP: 145,
        turbidity: 18.5,
        chlorophyll: 22.1
      },
      updateTime: new Date().toISOString()
    }
  ]
}

// 网箱数据
export function getCages() {
  return [
    {
      id: 'cage-001',
      name: '01 号网箱',
      block: 'A 区',
      species: 'xushi',
      speciesName: '许氏平鲉',
      spec: { perimeter: 60, material: 'HDPE 重力式', mesh: 25, depth: 12 },
      waterDepth: 12,
      stockCount: 8500,
      stockDate: '2025-03-15',
      avgWeight: 420,
      status: 'normal',
      fishActivity: 85,
      netStatus: 'normal',
      equipment: { light: true, aerator: true, feeder: true },
      deathRecords: [],
      sensorId: 'cage-sensor-001'
    },
    {
      id: 'cage-002',
      name: '02 号网箱',
      block: 'A 区',
      species: 'yafa',
      speciesName: '牙鲆',
      spec: { perimeter: 50, material: 'HDPE 重力式', mesh: 20, depth: 10 },
      waterDepth: 10,
      stockCount: 6000,
      stockDate: '2025-04-01',
      avgWeight: 380,
      status: 'normal',
      fishActivity: 78,
      netStatus: 'normal',
      equipment: { light: true, aerator: false, feeder: true },
      deathRecords: [],
      sensorId: null
    },
    {
      id: 'cage-003',
      name: '03 号网箱',
      block: 'A 区',
      species: 'liuxian',
      speciesName: '六线鱼',
      spec: { perimeter: 50, material: 'HDPE 重力式', mesh: 22, depth: 10 },
      waterDepth: 10,
      stockCount: 7200,
      stockDate: '2025-02-20',
      avgWeight: 350,
      status: 'warning',
      fishActivity: 65,
      netStatus: 'clean_needed',
      equipment: { light: true, aerator: true, feeder: true },
      deathRecords: [{ date: '2026-04-10', count: 15, reason: '水质应激' }],
      sensorId: null
    },
    {
      id: 'cage-004',
      name: '04 号网箱',
      block: 'B 区',
      species: 'xingban',
      speciesName: '星斑川鲽',
      spec: { perimeter: 60, material: 'HDPE 重力式', mesh: 28, depth: 12 },
      waterDepth: 12,
      stockCount: 5500,
      stockDate: '2025-05-10',
      avgWeight: 280,
      status: 'normal',
      fishActivity: 82,
      netStatus: 'normal',
      equipment: { light: true, aerator: true, feeder: true },
      deathRecords: [],
      sensorId: null
    },
    {
      id: 'cage-005',
      name: '05 号网箱',
      block: 'B 区',
      species: 'hedun',
      speciesName: '红鳍东方鲀',
      spec: { perimeter: 50, material: 'HDPE 重力式', mesh: 18, depth: 10 },
      waterDepth: 10,
      stockCount: 4000,
      stockDate: '2025-06-01',
      avgWeight: 520,
      status: 'alert',
      fishActivity: 45,
      netStatus: 'normal',
      equipment: { light: false, aerator: true, feeder: true },
      deathRecords: [
        { date: '2026-04-11', count: 25, reason: '缺氧' },
        { date: '2026-04-12', count: 18, reason: '缺氧' }
      ],
      sensorId: 'cage-sensor-002'
    },
    {
      id: 'cage-006',
      name: '06 号网箱',
      block: 'B 区',
      species: 'hualu',
      speciesName: '花鲈',
      spec: { perimeter: 60, material: 'HDPE 重力式', mesh: 30, depth: 15 },
      waterDepth: 15,
      stockCount: 9000,
      stockDate: '2025-04-15',
      avgWeight: 450,
      status: 'normal',
      fishActivity: 88,
      netStatus: 'normal',
      equipment: { light: true, aerator: true, feeder: true },
      deathRecords: [],
      sensorId: null
    }
  ]
}

// 病害预警数据
export function getAlerts() {
  return [
    {
      id: 'alert-001',
      level: 'L1',
      levelName: '紧急',
      type: '水质恶化',
      title: '05 号网箱 DO 骤降预警',
      description: '溶解氧从 7.2mg/L 降至 4.2mg/L，已触发红色告警',
      cageId: 'cage-005',
      cageName: '05 号网箱',
      stationId: 'cage-sensor-002',
      triggeredAt: '2026-04-12T08:30:00',
      status: 'active',
      suggestedAction: '立即开启增氧设备，减少投喂，检查网衣堵塞情况'
    },
    {
      id: 'alert-002',
      level: 'L2',
      levelName: '高危',
      type: '赤潮风险',
      title: '叶绿素 a 持续上升',
      description: '叶绿素 a 连续 3 日上升至 22.1μg/L，赤潮风险增加',
      cageId: null,
      cageName: 'B 区',
      stationId: 'cage-sensor-002',
      triggeredAt: '2026-04-11T14:00:00',
      status: 'active',
      suggestedAction: '准备应急转移预案，密切监测水质变化'
    },
    {
      id: 'alert-003',
      level: 'L3',
      levelName: '预警',
      type: '季节性提示',
      title: '春季升温期病害高发',
      description: '水温上升至 15℃以上，柱状黄杆菌病进入高发期',
      cageId: null,
      cageName: '全场',
      stationId: null,
      triggeredAt: '2026-04-10T09:00:00',
      status: 'active',
      suggestedAction: '加强巡查，注意鱼群摄食行为和体表状况'
    },
    {
      id: 'alert-004',
      level: 'L3',
      levelName: '预警',
      type: '网衣清洗',
      title: '03 号网箱需清洗',
      description: '03 号网箱已 45 天未清洗，浊度偏高',
      cageId: 'cage-003',
      cageName: '03 号网箱',
      stationId: null,
      triggeredAt: '2026-04-09T10:00:00',
      status: 'active',
      suggestedAction: '安排高压水枪清洗作业'
    },
    {
      id: 'alert-005',
      level: 'L4',
      levelName: '关注',
      type: '生长预测',
      title: '01 号网箱接近上市规格',
      description: '许氏平鲉平均体重 420g，距目标 500g 完成率 84%',
      cageId: 'cage-001',
      cageName: '01 号网箱',
      stationId: null,
      triggeredAt: '2026-04-08T08:00:00',
      status: 'active',
      suggestedAction: '继续正常投喂，预计 3 周后达到上市规格'
    }
  ]
}

// 养殖批次数据
export function getBatches() {
  return [
    {
      id: 'batch-001',
      cageId: 'cage-001',
      cageName: '01 号网箱',
      species: 'xushi',
      speciesName: '许氏平鲉',
      stockDate: '2025-03-15',
      initialCount: 9000,
      currentCount: 8500,
      survivalRate: 94.4,
      avgWeight: 420,
      targetWeight: 500,
      progress: 84,
      sgr: 0.85,
      fcr: 1.2,
      growthData: [
        { date: '2025-03-15', weight: 50, temp: 8 },
        { date: '2025-04-15', weight: 120, temp: 11 },
        { date: '2025-05-15', weight: 200, temp: 15 },
        { date: '2025-06-15', weight: 280, temp: 19 },
        { date: '2025-07-15', weight: 340, temp: 22 },
        { date: '2025-08-15', weight: 370, temp: 24 },
        { date: '2025-09-15', weight: 390, temp: 21 },
        { date: '2025-10-15', weight: 400, temp: 17 },
        { date: '2025-11-15', weight: 405, temp: 12 },
        { date: '2025-12-15', weight: 408, temp: 6 },
        { date: '2026-01-15', weight: 410, temp: 3 },
        { date: '2026-02-15', weight: 412, temp: 4 },
        { date: '2026-03-15', weight: 415, temp: 9 },
        { date: '2026-04-12', weight: 420, temp: 14 }
      ]
    },
    {
      id: 'batch-002',
      cageId: 'cage-002',
      cageName: '02 号网箱',
      species: 'yafa',
      speciesName: '牙鲆',
      stockDate: '2025-04-01',
      initialCount: 6500,
      currentCount: 6000,
      survivalRate: 92.3,
      avgWeight: 380,
      targetWeight: 500,
      progress: 76,
      sgr: 0.72,
      fcr: 1.3,
      growthData: [
        { date: '2025-04-01', weight: 80, temp: 12 },
        { date: '2025-05-01', weight: 140, temp: 15 },
        { date: '2025-06-01', weight: 200, temp: 19 },
        { date: '2025-07-01', weight: 250, temp: 22 },
        { date: '2025-08-01', weight: 290, temp: 24 },
        { date: '2025-09-01', weight: 320, temp: 22 },
        { date: '2025-10-01', weight: 340, temp: 18 },
        { date: '2025-11-01', weight: 355, temp: 14 },
        { date: '2025-12-01', weight: 365, temp: 8 },
        { date: '2026-01-01', weight: 370, temp: 4 },
        { date: '2026-02-01', weight: 372, temp: 3 },
        { date: '2026-03-01', weight: 375, temp: 8 },
        { date: '2026-04-12', weight: 380, temp: 14 }
      ]
    },
    {
      id: 'batch-003',
      cageId: 'cage-003',
      cageName: '03 号网箱',
      species: 'liuxian',
      speciesName: '六线鱼',
      stockDate: '2025-02-20',
      initialCount: 7800,
      currentCount: 7200,
      survivalRate: 92.3,
      avgWeight: 350,
      targetWeight: 400,
      progress: 87.5,
      sgr: 0.68,
      fcr: 1.25,
      growthData: [
        { date: '2025-02-20', weight: 40, temp: 6 },
        { date: '2025-03-20', weight: 90, temp: 9 },
        { date: '2025-04-20', weight: 140, temp: 13 },
        { date: '2025-05-20', weight: 190, temp: 16 },
        { date: '2025-06-20', weight: 230, temp: 20 },
        { date: '2025-07-20', weight: 260, temp: 23 },
        { date: '2025-08-20', weight: 280, temp: 24 },
        { date: '2025-09-20', weight: 300, temp: 20 },
        { date: '2025-10-20', weight: 315, temp: 16 },
        { date: '2025-11-20', weight: 325, temp: 11 },
        { date: '2025-12-20', weight: 332, temp: 5 },
        { date: '2026-01-20', weight: 335, temp: 2 },
        { date: '2026-02-20', weight: 338, temp: 3 },
        { date: '2026-03-20', weight: 345, temp: 9 },
        { date: '2026-04-12', weight: 350, temp: 14 }
      ]
    },
    {
      id: 'batch-004',
      cageId: 'cage-004',
      cageName: '04 号网箱',
      species: 'xingban',
      speciesName: '星斑川鲽',
      stockDate: '2025-05-10',
      initialCount: 6000,
      currentCount: 5500,
      survivalRate: 91.7,
      avgWeight: 280,
      targetWeight: 450,
      progress: 62,
      sgr: 0.75,
      fcr: 1.28,
      growthData: [
        { date: '2025-05-10', weight: 60, temp: 16 },
        { date: '2025-06-10', weight: 110, temp: 19 },
        { date: '2025-07-10', weight: 150, temp: 22 },
        { date: '2025-08-10', weight: 185, temp: 24 },
        { date: '2025-09-10', weight: 210, temp: 21 },
        { date: '2025-10-10', weight: 230, temp: 17 },
        { date: '2025-11-10', weight: 245, temp: 12 },
        { date: '2025-12-10', weight: 255, temp: 7 },
        { date: '2026-01-10', weight: 262, temp: 4 },
        { date: '2026-02-10', weight: 265, temp: 3 },
        { date: '2026-03-10', weight: 272, temp: 8 },
        { date: '2026-04-12', weight: 280, temp: 14 }
      ]
    },
    {
      id: 'batch-005',
      cageId: 'cage-005',
      cageName: '05 号网箱',
      species: 'hedun',
      speciesName: '红鳍东方鲀',
      stockDate: '2025-06-01',
      initialCount: 4500,
      currentCount: 4000,
      survivalRate: 88.9,
      avgWeight: 520,
      targetWeight: 600,
      progress: 87,
      sgr: 0.92,
      fcr: 1.15,
      growthData: [
        { date: '2025-06-01', weight: 100, temp: 20 },
        { date: '2025-07-01', weight: 180, temp: 23 },
        { date: '2025-08-01', weight: 260, temp: 25 },
        { date: '2025-09-01', weight: 340, temp: 23 },
        { date: '2025-10-01', weight: 400, temp: 19 },
        { date: '2025-11-01', weight: 440, temp: 15 },
        { date: '2025-12-01', weight: 470, temp: 10 },
        { date: '2026-01-01', weight: 490, temp: 6 },
        { date: '2026-02-01', weight: 500, temp: 4 },
        { date: '2026-03-01', weight: 510, temp: 9 },
        { date: '2026-04-12', weight: 520, temp: 16 }
      ]
    },
    {
      id: 'batch-006',
      cageId: 'cage-006',
      cageName: '06 号网箱',
      species: 'hualu',
      speciesName: '花鲈',
      stockDate: '2025-04-15',
      initialCount: 9500,
      currentCount: 9000,
      survivalRate: 94.7,
      avgWeight: 450,
      targetWeight: 600,
      progress: 75,
      sgr: 0.88,
      fcr: 1.22,
      growthData: [
        { date: '2025-04-15', weight: 70, temp: 13 },
        { date: '2025-05-15', weight: 140, temp: 16 },
        { date: '2025-06-15', weight: 220, temp: 20 },
        { date: '2025-07-15', weight: 300, temp: 23 },
        { date: '2025-08-15', weight: 360, temp: 25 },
        { date: '2025-09-15', weight: 400, temp: 22 },
        { date: '2025-10-15', weight: 420, temp: 18 },
        { date: '2025-11-15', weight: 430, temp: 13 },
        { date: '2025-12-15', weight: 435, temp: 8 },
        { date: '2026-01-15', weight: 440, temp: 4 },
        { date: '2026-02-15', weight: 442, temp: 3 },
        { date: '2026-03-15', weight: 445, temp: 9 },
        { date: '2026-04-12', weight: 450, temp: 14 }
      ]
    }
  ]
}

// 养殖建议数据
export function getAdvices() {
  return [
    {
      id: 'advice-001',
      type: 'emergency',
      typeName: '紧急增氧',
      priority: 1,
      title: '05 号网箱立即增氧',
      description: 'DO 降至 4.2mg/L，已低于危险阈值',
      details: '当前溶解氧 4.2mg/L，远低于许氏平鲉最低要求 6.0mg/L。建议立即开启微孔曝气设备，并暂缓今日投喂。',
      cageId: 'cage-005',
      status: 'pending',
      createdAt: '2026-04-12T08:30:00',
      reference: 'DO 传感器实时数据'
    },
    {
      id: 'advice-002',
      type: 'warning',
      typeName: '赤潮应对',
      priority: 2,
      title: '准备赤潮应急预案',
      description: '叶绿素 a 连续上升，赤潮风险增加',
      details: 'B 区叶绿素 a 已达 22.1μg/L，超过预警阈值 20μg/L。建议准备应急转移预案，检查增氧设备状态，必要时提前分箱。',
      cageId: null,
      status: 'pending',
      createdAt: '2026-04-11T14:00:00',
      reference: '叶绿素 a + 磷酸盐趋势分析'
    },
    {
      id: 'advice-003',
      type: 'feeding',
      typeName: '投喂调整',
      priority: 3,
      title: '03 号网箱减少投喂',
      description: '水质临界期，建议投喂量减至 80%',
      details: '当前水温 14.5℃，六线鱼处于适温范围，但浊度偏高。建议投喂量减至正常量的 80%，观察摄食情况后再调整。',
      cageId: 'cage-003',
      status: 'pending',
      createdAt: '2026-04-11T09:00:00',
      reference: '水温 + 浊度 + 摄食率分析'
    },
    {
      id: 'advice-004',
      type: 'maintenance',
      typeName: '网衣清洗',
      priority: 3,
      title: '03 号网箱安排清洗',
      description: '已 45 天未清洗，浊度持续偏高',
      details: '03 号网箱上次清洗时间为 2026-02-25，已 45 天。当前浊度 8.5NTU 高于正常水平。建议安排高压水枪清洗作业。',
      cageId: 'cage-003',
      status: 'pending',
      createdAt: '2026-04-09T10:00:00',
      reference: '清洗周期 + 浊度数据'
    },
    {
      id: 'advice-005',
      type: 'harvest',
      typeName: '收获时机',
      priority: 4,
      title: '01 号网箱可安排捕捞',
      description: '平均体重 520g，已达上市规格',
      details: '01 号网箱许氏平鲉平均体重 520g，超过目标上市规格 500g。当前市场价格稳定，建议本周安排捕捞上市。',
      cageId: 'cage-001',
      status: 'pending',
      createdAt: '2026-04-08T08:00:00',
      reference: '生长模型 + 市场周期'
    },
    {
      id: 'advice-006',
      type: 'health',
      typeName: '健康预防',
      priority: 4,
      title: '添加维生素增强免疫',
      description: '近期水温变化大，建议添加维生素 C',
      details: '近一周水温波动超过 4℃，鱼类处于应激状态。建议在饲料中添加维生素 C 和免疫多糖，提高鱼群免疫力。',
      cageId: null,
      status: 'active',
      createdAt: '2026-04-07T08:00:00',
      reference: '季节 + 应激事件分析'
    }
  ]
}

// 病害知识库数据
export function getDiseaseKnowledge() {
  return [
    {
      id: 'disease-001',
      name: '弧菌病',
      pathogen: '弧菌属（Vibrio spp.）',
      season: '夏秋季（6-10 月）',
      symptoms: '体表溃疡、鳞片脱落、腹部膨大、眼球突出',
      waterRelation: '水温>20℃、有机物含量高时易发',
      prevention: '定期消毒、保持水质清洁、合理密度',
      treatment: '抗生素药饵、改善水质、隔离病鱼',
      species: ['许氏平鲉', '花鲈', '牙鲆']
    },
    {
      id: 'disease-002',
      name: '溃疡病',
      pathogen: '细菌性',
      season: '春夏季（4-8 月）',
      symptoms: '体表出现圆形或椭圆形溃疡灶，边缘红肿',
      waterRelation: '水温 15-25℃、水质恶化时易发',
      prevention: '避免机械损伤、定期消毒、增强体质',
      treatment: '外用消毒剂 + 内服抗生素',
      species: ['许氏平鲉', '六线鱼']
    },
    {
      id: 'disease-003',
      name: '柱状黄杆菌病（烂嘴烂鳍）',
      pathogen: '柱状黄杆菌（Flavobacterium columnare）',
      season: '春季升温期（3-5 月）',
      symptoms: '口部糜烂、鳍条腐烂、鳃丝坏死',
      waterRelation: '水温 10-20℃、春季升温期高发',
      prevention: '升温期加强巡查、避免应激',
      treatment: '药浴消毒、抗生素治疗',
      species: ['许氏平鲉', '牙鲆', '花鲈']
    },
    {
      id: 'disease-004',
      name: '本尼登虫病',
      pathogen: '本尼登吸虫（Benedenia seriolae）',
      season: '秋季降温期（9-11 月）',
      symptoms: '体表黏液增多、摩擦网壁、跳跃不安',
      waterRelation: '水温 15-22℃、寄生虫感染高峰期',
      prevention: '定期网衣清洗、降低养殖密度',
      treatment: '淡水浴、敌百虫药浴',
      species: ['许氏平鲉', '花鲈']
    },
    {
      id: 'disease-005',
      name: '刺激隐核虫病（海水白点病）',
      pathogen: '刺激隐核虫（Cryptocaryon irritans）',
      season: '夏秋季（6-10 月）',
      symptoms: '体表布满小白点、鳃丝苍白、呼吸困难',
      waterRelation: '水温 20-28℃、密闭水体易发',
      prevention: '保持水流畅通、避免交叉感染',
      treatment: '硫酸铜药浴、提高盐度',
      species: ['许氏平鲉', '牙鲆', '花鲈']
    },
    {
      id: 'disease-006',
      name: '冷应激综合征',
      pathogen: '非传染性',
      season: '冬季（12-3 月）',
      symptoms: '摄食停止、活动减少、体表黏液增多、免疫力下降',
      waterRelation: '水温<5℃、水温急剧下降时',
      prevention: '冬季前强化营养、添加抗应激剂',
      treatment: '保温、减少惊扰、补充维生素',
      species: ['许氏平鲉', '六线鱼', '花鲈']
    },
    {
      id: 'disease-007',
      name: '气泡病',
      pathogen: '非传染性',
      season: '春季升温期（3-5 月）',
      symptoms: '鱼鳔充气、失去平衡、浮于水面',
      waterRelation: '水温急升导致 DO 过饱和',
      prevention: '避免水温急剧变化、保持气体平衡',
      treatment: '增加水深、缓慢换水',
      species: ['所有品种']
    }
  ]
}

// 天气预报数据（大连近海）
export function getWeatherForecast() {
  return [
    {
      date: '2026-04-13',
      day: '今日',
      high: 16,
      low: 8,
      condition: '多云转晴',
      wind: '南风 3-4 级',
      rain: 10,
      waveHeight: 0.8
    },
    {
      date: '2026-04-14',
      day: '明日',
      high: 18,
      low: 10,
      condition: '晴',
      wind: '东南风 2-3 级',
      rain: 0,
      waveHeight: 0.5
    },
    {
      date: '2026-04-15',
      day: '后天',
      high: 17,
      low: 11,
      condition: '阴有小雨',
      wind: '东风 4-5 级',
      rain: 80,
      waveHeight: 1.2
    }
  ]
}

// 操作日志数据
export function getOperationLogs() {
  return [
    {
      id: 'log-001',
      type: 'feeding',
      typeName: '投喂',
      cageId: 'cage-001',
      cageName: '01 号网箱',
      operator: '张师傅',
      timestamp: '2026-04-12T07:30:00',
      details: '投喂配合饲料 25kg，摄食良好'
    },
    {
      id: 'log-002',
      type: 'net_clean',
      typeName: '网衣清洗',
      cageId: 'cage-002',
      cageName: '02 号网箱',
      operator: '李师傅',
      timestamp: '2026-04-11T14:00:00',
      details: '高压水枪清洗网衣，更换副网'
    },
    {
      id: 'log-003',
      type: 'death_removal',
      typeName: '死鱼清理',
      cageId: 'cage-005',
      cageName: '05 号网箱',
      operator: '王师傅',
      timestamp: '2026-04-12T06:00:00',
      details: '清理死鱼 25 尾，疑似缺氧'
    },
    {
      id: 'log-004',
      type: 'equipment',
      typeName: '设备维护',
      cageId: 'cage-006',
      cageName: '06 号网箱',
      operator: '赵师傅',
      timestamp: '2026-04-10T10:00:00',
      details: '检查增氧设备，运行正常'
    },
    {
      id: 'log-005',
      type: 'observation',
      typeName: '巡查记录',
      cageId: null,
      cageName: '全场',
      operator: '张师傅',
      timestamp: '2026-04-12T16:00:00',
      details: '全场巡查，05 号网箱鱼群活动偏弱，已开启增氧'
    }
  ]
}

//  Dashboard 汇总数据
export function getDashboardSummary() {
  const stations = getOceanStations()
  const cages = getCages()
  const alerts = getAlerts()

  const temps = stations.map(s => s.data.temperature)
  const dos = stations.map(s => s.data.DO)
  const salinities = stations.map(s => s.data.salinity)

  return {
    avgTemp: (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1),
    avgDO: (dos.reduce((a, b) => a + b, 0) / dos.length).toFixed(1),
    avgSalinity: (salinities.reduce((a, b) => a + b, 0) / salinities.length).toFixed(1),
    windLevel: 3,
    activeAlerts: alerts.filter(a => a.status === 'active').length,
    todayFeeding: 6,
    todayNetChange: 1,
    workingCages: cages.filter(c => c.status === 'normal').length
  }
}

// 历史数据（用于图表）
export function getHistoryData(stationId, hours = 24) {
  const data = []
  const now = new Date()

  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000)
    data.push({
      time: time.toISOString(),
      temperature: 12 + Math.random() * 6 + Math.sin(i / 6) * 3,
      salinity: 29 + Math.random() * 2,
      DO: 6 + Math.random() * 3,
      pH: 7.8 + Math.random() * 0.5,
      chlorophyll: 3 + Math.random() * 10
    })
  }

  return data
}
