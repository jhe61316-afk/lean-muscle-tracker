(() => {
  const STORAGE_KEY = 'thinMuscleTracker_v1';

  const DEFAULT_SETTINGS = {
    calTrain: 2050,
    calRest: 1850,
    protein: 150,
    carbTrain: 215,
    carbRest: 165,
    fat: 68,
    water: 2500,
    steps: 8500,
    sleep: 7,
    goalWeight: 77.5,
    setsTarget: 16,
    aiProvider: 'zhipu',
    aiApiKey: '',
    aiEndpoint: '',
    aiModel: '',
    geminiKey: '',
    saveThumbs: true
  };

  const AI_PROVIDERS = {
    zhipu: {
      label: '智谱 GLM-4V-Flash',
      endpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
      model: 'glm-4v-flash',
      guide: '国内直连、完全免费且极快！打开 open.bigmodel.cn 注册 → API Keys 新建并粘贴即可。'
    },
    dashscope: {
      label: '通义千问 Qwen-VL',
      endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
      model: 'qwen3-vl-plus',
      guide: '阿里云百炼国内直连！默认用 qwen3-vl-plus（如你开通了别的视觉模型名，可直接在下方「模型名称」里修改）。'
    },
    siliconflow: {
      label: '硅基流动 SiliconFlow',
      endpoint: 'https://api.siliconflow.cn/v1/chat/completions',
      model: 'Qwen/Qwen2.5-VL-7B-Instruct',
      guide: '国内直连多模型平台！打开 cloud.siliconflow.cn → API 密钥 新建并粘贴。'
    },
    gemini: {
      label: 'Google Gemini',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/interactions',
      model: 'gemini-4-hydrogen',
      guide: '需可访问 Google 网络；打开 aistudio.google.com/apikey 创建 AIza... 密钥。'
    },
    custom: {
      label: '自定义 OpenAI 兼容',
      endpoint: '',
      model: '',
      guide: '填写任意 OpenAI 兼容视觉接口的完整 Endpoint URL 和模型名称。'
    }
  };

  // Day-of-week schedule: 0=Sun, 1=Mon, ... 6=Sat
  const DEFAULT_WEEK_PLAN = {
    1: 'strengthA', // Mon
    2: 'cardio',    // Tue
    3: 'strengthB', // Wed
    4: 'rest',      // Thu
    5: 'strengthA', // Fri
    6: 'cardio',    // Sat
    0: 'rest'       // Sun
  };

  const WORKOUT_MODES = {
    bodyweight: ['strengthA', 'strengthB', 'climbPull', 'functional', 'isometric', 'cardio', 'rest'],
    gym: ['gymChest', 'gymBack', 'gymShoulders', 'gymLegs', 'climbPull', 'functional', 'isometric', 'gymCore', 'cardio']
  };

  const WORKOUTS = {
    strengthA: {
      label: '力量 A',
      title: '力量 A（负重拉 / 推 / 肩 / 腿 / 腹）',
      desc: '组间休息 90–120 秒，每组距力竭保留 1 次；下放慢 2–3 秒，动作全程不耸肩不塌腰',
      exercises: [
        {
          id: 'pullup_wide',
          name: '负重正握引体向上',
          target: '4 组 × 6–10 次',
          defaultWeight: '+7.5',
          defaultReps: '8',
          sets: 4,
          cue: '背阔肌主导，底部控制慢放，稳做 10 次可加 2.5kg'
        },
        {
          id: 'pushup_decline',
          name: '负重垫脚俯卧撑（上胸）',
          target: '4 组 × 8–12 次',
          defaultWeight: '+5',
          defaultReps: '10',
          sets: 4,
          cue: '脚搭凳子/沙发，背双肩包负重，慢下 2 秒'
        },
        {
          id: 'pike_pushup',
          name: '派克俯卧撑（三角肌）',
          target: '3 组 × 8–12 次',
          defaultWeight: '自重',
          defaultReps: '10',
          sets: 3,
          cue: '屁股抬高呈倒 V，把肩膀撑宽是薄肌关键'
        },
        {
          id: 'bulgarian',
          name: '负重保加利亚分腿蹲（每侧）',
          target: '3 组 × 每侧 8–12 次',
          defaultWeight: '+5',
          defaultReps: '10',
          sets: 3,
          cue: '190cm 单腿刺激远超自重深蹲，躯干微前倾'
        },
        {
          id: 'hanging_leg_raise',
          name: '悬垂直腿 / 屈膝举腿',
          target: '3 组 × 10–15 次',
          defaultWeight: '自重',
          defaultReps: '12',
          sets: 3,
          cue: '卷骨盆向上而不是光甩腿，下落控制不晃'
        }
      ]
    },
    strengthB: {
      label: '力量 B',
      title: '力量 B（变式饱满度 / 臀腿后侧 / 核心）',
      desc: '换握距和角度全面刺激，巩固倒三角与腹肌厚度，组间休息 90–120 秒',
      exercises: [
        {
          id: 'pullup_chin',
          name: '负重反握 / 对握引体向上',
          target: '4 组 × 6–10 次',
          defaultWeight: '+10',
          defaultReps: '8',
          sets: 4,
          cue: '可比正握多挂一点重量，同时强化手臂二头'
        },
        {
          id: 'pushup_wide_dip',
          name: '负重宽距俯卧撑 / 双杠臂屈伸',
          target: '4 组 × 8–12 次',
          defaultWeight: '+5',
          defaultReps: '10',
          sets: 4,
          cue: '胸大肌充分拉伸，避免肩前侧耸起'
        },
        {
          id: 'tempo_squat',
          name: '慢速深蹲（下放 3 秒底停 1 秒）',
          target: '3 组 × 12–15 次',
          defaultWeight: '+5',
          defaultReps: '12',
          sets: 3,
          cue: '不抢次数，全程张力不断'
        },
        {
          id: 'single_glute_bridge',
          name: '单腿臀桥（每侧）',
          target: '3 组 × 每侧 10–12 次',
          defaultWeight: '自重',
          defaultReps: '12',
          sets: 3,
          cue: '强化臀大肌与腘绳肌，缓解久坐腰痛'
        },
        {
          id: 'plank_core',
          name: 'RKC 强力平板支撑 / 健腹轮',
          target: '3 组 × 45–60 秒',
          defaultWeight: '自重',
          defaultReps: '50秒',
          sets: 3,
          cue: '主动夹臀、手肘向脚尖方向暗发力'
        }
      ]
    },
    cardio: {
      label: '有氧+步数',
      title: '低强度燃脂日（轻松恢复，不掉肌肉）',
      desc: '心率维持 120–135（能边动边说话），搭配日常步行 8,000–10,000 步',
      exercises: [
        {
          id: 'liss_cardio',
          name: '坡度快走 / 轻松慢跑 / 骑行',
          target: '1 组 × 25–30 分钟',
          defaultWeight: '轻松',
          defaultReps: '30分',
          sets: 1,
          cue: '别冲刺跑到力竭，今天的目标是拉高消耗同时促进恢复'
        },
        {
          id: 'mobility',
          name: '胸椎、肩袖与髋屈肌拉伸',
          target: '1 组 × 10 分钟',
          defaultWeight: '放松',
          defaultReps: '10分',
          sets: 1,
          cue: '大高个必备，让下次负重引体幅度更完整'
        }
      ]
    },
    rest: {
      label: '休息/拉伸',
      title: '主动恢复日（把肌肉长出来）',
      desc: '40 岁薄肌同样靠休息和睡眠完成超量恢复；晚餐主食略减，蛋白依然要够',
      exercises: [
        {
          id: 'easy_walk',
          name: '日常轻松散步',
          target: '目标 8,000 步',
          defaultWeight: '日常',
          defaultReps: '8000',
          sets: 1,
          cue: '饭后走 15–20 分钟最控糖'
        },
        {
          id: 'sleep_recovery',
          name: '早睡恢复（7–8 小时）',
          target: '今晚目标 ≥ 7 小时',
          defaultWeight: '恢复',
          defaultReps: '7.5h',
          sets: 1,
          cue: '睡不够皮质醇升高，腰腹最难收'
        }
      ]
    },
    // --- Gym body-part plans (minimal & high-ROI for 190cm / 40yo lean muscle) ---
    gymChest: {
      label: '胸+三头',
      mode: 'gym',
      title: '健身房 · 胸 + 三头（饱满上胸轮廓）',
      desc: '组间休息 90–120 秒，控制离心下放 2 秒，不耸肩',
      exercises: [
        { id: 'gym_incline_db', name: '上斜哑铃卧推', target: '4 组 × 8–12 次', defaultWeight: '20', defaultReps: '10', sets: 4, cue: '30° 凳面最练上胸，薄肌穿 T 恤更挺拔' },
        { id: 'gym_chest_press', name: '器械/杠铃平板卧推', target: '3 组 × 8–10 次', defaultWeight: '50', defaultReps: '10', sets: 3, cue: '沉肩收肩胛，控制轨迹不弹胸' },
        { id: 'gym_cable_fly', name: '龙门架/蝴蝶机夹胸', target: '3 组 × 12–15 次', defaultWeight: '25', defaultReps: '12', sets: 3, cue: '顶峰挤压 1 秒，拉开胸肌中缝线条' },
        { id: 'gym_triceps_rope', name: '绳索下压（三头）', target: '3 组 × 12–15 次', defaultWeight: '20', defaultReps: '12', sets: 3, cue: '肘部贴紧身体，底部向外拨开' }
      ]
    },
    gymBack: {
      label: '背+二头',
      mode: 'gym',
      title: '健身房 · 背 + 二头（倒三角宽度）',
      desc: '利用你强项引体开场，再用器械补厚背部细节',
      exercises: [
        { id: 'gym_pullup', name: '负重引体向上', target: '4 组 × 6–10 次', defaultWeight: '+7.5', defaultReps: '8', sets: 4, cue: '保留你的王牌动作，稳做 10 次再加重' },
        { id: 'gym_lat_pulldown', name: '高位下拉（对握/宽握）', target: '3 组 × 10–12 次', defaultWeight: '50', defaultReps: '10', sets: 3, cue: '拉到上胸，手肘向下插而非后甩' },
        { id: 'gym_seated_row', name: '坐姿绳索划船', target: '3 组 × 10–12 次', defaultWeight: '45', defaultReps: '10', sets: 3, cue: '背打直不晃腰，挤压肩胛骨 1 秒' },
        { id: 'gym_db_curl', name: '哑铃弯举（二头）', target: '3 组 × 10–12 次', defaultWeight: '10', defaultReps: '12', sets: 3, cue: '大臂贴身不借力，慢下 2 秒' }
      ]
    },
    gymShoulders: {
      label: '肩部',
      mode: 'gym',
      title: '健身房 · 肩部（撑宽肩架核心）',
      desc: '190cm 薄肌最加分部位：中束 + 后束优先',
      exercises: [
        { id: 'gym_ohp_db', name: '坐姿哑铃推举', target: '4 组 × 8–12 次', defaultWeight: '14', defaultReps: '10', sets: 4, cue: '手肘略微向前收，保护肩袖' },
        { id: 'gym_lat_raise', name: '哑铃/龙门架侧平举', target: '4 组 × 12–15 次', defaultWeight: '7.5', defaultReps: '15', sets: 4, cue: '轻量高质不耸肩，手肘高于手腕' },
        { id: 'gym_face_pull', name: '绳索面拉 / 蝴蝶机反向飞鸟', target: '3 组 × 15 次', defaultWeight: '20', defaultReps: '15', sets: 3, cue: '强化后束和肩袖，圆肩驼背克星' }
      ]
    },
    gymLegs: {
      label: '腿臀',
      mode: 'gym',
      title: '健身房 · 腿臀（保代谢 + 护腰膝）',
      desc: '大高个优先选固定器械/分腿蹲，压力更小更安全',
      exercises: [
        { id: 'gym_leg_press', name: '倒蹬机 / 哈克深蹲', target: '4 组 × 10–12 次', defaultWeight: '80', defaultReps: '10', sets: 4, cue: '腰背紧贴靠垫，膝盖不锁死' },
        { id: 'gym_rdl', name: '哑铃罗马尼亚硬拉', target: '3 组 × 10–12 次', defaultWeight: '16', defaultReps: '10', sets: 3, cue: '屈髋后推臀部，感受大腿后侧拉伸' },
        { id: 'gym_leg_curl', name: '坐姿/俯卧腿弯举', target: '3 组 × 12–15 次', defaultWeight: '30', defaultReps: '12', sets: 3, cue: '顶峰停 1 秒，补齐腿后侧力量' },
        { id: 'gym_calf_raise', name: '站姿/坐姿提踵', target: '3 组 × 15 次', defaultWeight: '40', defaultReps: '15', sets: 3, cue: '底部拉伸充分，慢起慢放' }
      ]
    },
    gymCore: {
      label: '核心/腹',
      mode: 'gym',
      title: '健身房 · 核心 / 腹肌（雕刻线条）',
      desc: '可单独练，也可任意力量日后挑 2 个收尾',
      exercises: [
        { id: 'gym_hang_leg', name: '悬垂直腿 / 屈膝举腿', target: '4 组 × 10–15 次', defaultWeight: '自重', defaultReps: '12', sets: 4, cue: '卷骨盆向上，下落不荡秋千' },
        { id: 'gym_cable_crunch', name: '龙门架跪姿卷腹', target: '3 组 × 12–15 次', defaultWeight: '25', defaultReps: '12', sets: 3, cue: '用腹肌发力卷胸口向膝盖' },
        { id: 'gym_ab_wheel', name: '健腹轮 / 平板支撑', target: '3 组 × 10–15 次', defaultWeight: '自重', defaultReps: '12', sets: 3, cue: '全程夹臀收腹，绝不塌腰' }
      ]
    },
    functional: {
      label: '功能性',
      mode: 'both',
      title: '功能性训练（约 60 分钟 · 爆发力 / 稳定 / 燃脂）',
      desc: '5 分钟热身 + 45 分钟复合循环 + 10 分钟拉伸；提升 40 岁心肺、协调与真实体能',
      exercises: [
        { id: 'fn_kettlebell_swing', name: '壶铃摆荡 / 哑铃髋铰链摆荡', target: '4 组 × 15–20 次', defaultWeight: '16', defaultReps: '18', sets: 4, cue: '臀部发力蹬髋弹起，不靠腰和手臂硬拎' },
        { id: 'fn_farmers_walk', name: '农夫行走（双侧负重）', target: '4 组 × 30–40 米 / 45 秒', defaultWeight: '20', defaultReps: '40s', sets: 4, cue: '挺胸沉肩走直线，握力/上背/核心同步爆燃' },
        { id: 'fn_bear_crawl', name: '熊爬（前爬+后退）', target: '3 组 × 30–40 秒', defaultWeight: '自重', defaultReps: '35s', sets: 3, cue: '膝盖离地 2cm，腰背平如桌面，核心拉满' },
        { id: 'fn_walking_lunge', name: '行走箭步蹲 / 交替弓步跳', target: '3 组 × 每侧 10–12 次', defaultWeight: '自重', defaultReps: '12', sets: 3, cue: '下盘稳定 + 拉高心率，兼顾臀腿线条' },
        { id: 'fn_pallof_burpee', name: '抗旋转推举 / 简化波比跳', target: '3 组 × 10–12 次', defaultWeight: '自重', defaultReps: '12', sets: 3, cue: '核心紧绷不扭转，最后一组把心率拉起来' }
      ]
    },
    isometric: {
      label: '静态训练',
      mode: 'both',
      title: '静态 / 等长训练（护关节 + 核心极致紧致）',
      desc: '零冲击、超强韧带与深层核心；可单练 45–60 分钟，或力量日末尾挑 2 个收尾',
      exercises: [
        { id: 'iso_dead_hang', name: '单杠悬垂静挂（沉肩/放松交替）', target: '4 组 × 30–45 秒', defaultWeight: '自重', defaultReps: '40s', sets: 4, cue: '大高个护肩/减压脊柱神动作，顺便拉满握力' },
        { id: 'iso_wall_sit', name: '靠墙静蹲（大腿与地面平行）', target: '4 组 × 45–60 秒', defaultWeight: '自重', defaultReps: '50s', sets: 4, cue: '膝盖不超脚尖，保护膝关节、练出股四头肌耐力' },
        { id: 'iso_rkc_plank', name: 'RKC 强力平板支撑', target: '3 组 × 30–45 秒', defaultWeight: '自重', defaultReps: '40s', sets: 3, cue: '用力夹臀并把手肘往脚尖方向暗拉，30秒胜过普通2分钟' },
        { id: 'iso_side_plank', name: '侧平板支撑（左右各算）', target: '3 组 × 每侧 30–45 秒', defaultWeight: '自重', defaultReps: '35s', sets: 3, cue: '雕刻侧腰腹人鱼线、预防下背痛' },
        { id: 'iso_hollow_lsit', name: '死虫静控 / L-sit 屈膝静撑', target: '3 组 × 25–40 秒', defaultWeight: '自重', defaultReps: '30s', sets: 3, cue: '下背紧贴地面不留缝，深层腹横肌收紧腰围' }
      ]
    },
    climbPull: {
      label: '🧗 攀岩引体',
      mode: 'both',
      title: '攀岩专项 · 引体 / 锁臂 / 背臂爆发（60 分钟）',
      desc: '按你 +5kg×12 的基础进阶：爆发拉 → 偏心锁臂 → 握力耐力 → 护肘收尾，每组休足 2–3 分钟',
      exercises: [
        { id: 'cl_explosive_pullup', name: '爆发胸触杠引体（重拉快起）', target: '4 组 × 5–6 次', defaultWeight: '+7.5', defaultReps: '6', sets: 4, cue: '模拟动态抓点：用力爆发拉至胸口碰杠，慢放 2 秒，不刷次数' },
        { id: 'cl_weighted_lockoff', name: '锁臂引体（顶部/90° 各停 3 秒）', target: '4 组 × 3–5 次', defaultWeight: '+5', defaultReps: '4', sets: 4, cue: '攀岩核心能力：拉到顶停 3 秒→降到 90° 停 3 秒→慢放到底' },
        { id: 'cl_archer_pullup', name: '弓手引体 / 毛巾高低手引体', target: '3 组 × 每侧 4–6 次', defaultWeight: '自重', defaultReps: '5', sets: 3, cue: '练单臂转移力量，一手主拉一手辅助滑动，左右轮换' },
        { id: 'cl_weighted_chin_slow', name: '负重反握引体（慢离心 4 秒）', target: '3 组 × 6–8 次', defaultWeight: '+10', defaultReps: '6', sets: 3, cue: '强攻二头与下背厚度，4 秒超慢下放大幅强化肌腱抗拉' },
        { id: 'cl_towel_hang', name: '毛巾握悬垂静挂（抓握力）', target: '3 组 × 25–40 秒', defaultWeight: '自重', defaultReps: '30s', sets: 3, cue: '两手抓毛巾绕过单杠沉肩挂住，直接迁移到攀岩捏点/指力' },
        { id: 'cl_scapular_face', name: '肩胛引体 + 绳索/弹力带面拉', target: '3 组 × 12–15 次', defaultWeight: '自重', defaultReps: '15', sets: 3, cue: '40 岁攀岩必做护肘护肩收尾，远离网球肘和肩撞击' }
      ]
    }
  };

  const MEAL_SLOTS = [
    {
      id: 'meal1',
      title: '第一餐（早餐）',
      target: '目标：45–50 g 蛋白 · ~550 kcal',
      quick: [
        { label: '+ 水煮蛋', food: { name: '水煮蛋', cal: 72, protein: 6.3, carb: 0.5, fat: 4.8 } },
        { label: '+ 希腊酸奶', food: { name: '无糖希腊酸奶', cal: 140, protein: 18, carb: 8, fat: 4 } },
        { label: '+ 普通酸奶', food: { name: '普通风味酸奶', cal: 135, protein: 4.5, carb: 19, fat: 4 } },
        { label: '+ Nutri-Brex', food: { name: 'Nutri-Brex', cal: 53, protein: 1.8, carb: 10, fat: 0.2 } },
        { label: '+ 蛋白粉', food: { name: '乳清蛋白粉', cal: 120, protein: 24, carb: 2, fat: 1.5 } }
      ]
    },
    {
      id: 'snack',
      title: '下午加餐（30 秒补给）',
      target: '目标：30–35 g 蛋白 · ~250–300 kcal',
      quick: [
        { label: '+ 蛋白粉', food: { name: '乳清蛋白粉', cal: 120, protein: 24, carb: 2, fat: 1.5 } },
        { label: '+ 希腊酸奶', food: { name: '无糖希腊酸奶', cal: 140, protein: 18, carb: 8, fat: 4 } },
        { label: '+ 水果', food: { name: '水果', cal: 85, protein: 0.5, carb: 22, fat: 0.3 } },
        { label: '+ 坚果', food: { name: '坚果', cal: 95, protein: 3, carb: 3, fat: 8.5 } }
      ]
    },
    {
      id: 'meal2',
      title: '第二餐（晚餐）',
      target: '目标：60–70 g 蛋白 · ~900–1000 kcal',
      quick: [
        { label: '+ 鸡胸肉', food: { name: '鸡胸肉', cal: 330, protein: 62, carb: 0, fat: 7 } },
        { label: '+ 瘦牛肉', food: { name: '瘦牛肉', cal: 360, protein: 54, carb: 0, fat: 15 } },
        { label: '+ 虾/鱼', food: { name: '虾仁/鱼肉', cal: 270, protein: 55, carb: 1, fat: 4 } },
        { label: '+ 米饭', food: { name: '米饭', cal: 175, protein: 4, carb: 39, fat: 0.5 } },
        { label: '+ 蔬菜', food: { name: '炒蔬菜', cal: 110, protein: 4, carb: 10, fat: 6 } }
      ]
    },
    {
      id: 'extra',
      title: '应酬 / 额外补充',
      target: '酒水已按对减脂友好度分类，点击后可用标尺调杯数',
      quickGroups: [
        {
          label: '🟢 低糖优选（推荐）',
          items: [
            { label: '+ 威士忌', food: { name: '威士忌', cal: 110, protein: 0, carb: 0, fat: 0, alcohol: 1 } },
            { label: '+ 伏特加/金酒', food: { name: '伏特加/金酒', cal: 100, protein: 0, carb: 0, fat: 0, alcohol: 1 } },
            { label: '+ 干红', food: { name: '干红葡萄酒', cal: 120, protein: 0, carb: 3, fat: 0, alcohol: 1 } },
            { label: '+ 干白', food: { name: '干白葡萄酒', cal: 118, protein: 0, carb: 3, fat: 0, alcohol: 1 } }
          ]
        },
        {
          label: '🟡 适中控制（烈度/糖）',
          items: [
            { label: '+ 白酒', food: { name: '白酒', cal: 145, protein: 0, carb: 0, fat: 0, alcohol: 1 } },
            { label: '+ 清酒', food: { name: '清酒', cal: 135, protein: 0, carb: 6, fat: 0, alcohol: 1 } },
            { label: '+ 黄酒', food: { name: '黄酒', cal: 125, protein: 1, carb: 7, fat: 0, alcohol: 1 } }
          ]
        },
        {
          label: '🔴 易囤肚腩（少喝）',
          items: [
            { label: '+ 啤酒', food: { name: '啤酒', cal: 215, protein: 2, carb: 18, fat: 0, alcohol: 1 } },
            { label: '+ 预调酒/果酒', food: { name: '果酒/预调酒', cal: 195, protein: 0, carb: 20, fat: 0, alcohol: 1 } },
            { label: '+ 甜酒/起泡酒', food: { name: '甜酒/起泡酒', cal: 155, protein: 0, carb: 14, fat: 0, alcohol: 1 } }
          ]
        },
        {
          label: '🥩 应酬前垫肚',
          items: [
            { label: '+ 蛋白粉', food: { name: '乳清蛋白粉', cal: 120, protein: 24, carb: 2, fat: 1.5 } }
          ]
        }
      ]
    }
  ];

  const FOOD_CATEGORIES = [
    { id: 'all', label: '全部' },
    { id: 'mine', label: '⭐ 我拍过的' },
    { id: 'meat', label: '🥩 肉蛋海鲜' },
    { id: 'veg', label: '🥦 蔬菜' },
    { id: 'fruit', label: '🍎 水果' },
    { id: 'carb', label: '🍚 主食粗粮' },
    { id: 'dairy', label: '🥛 奶/饮品' },
    { id: 'other', label: '🍱 餐食/酒水' }
  ];

  const QUICK_FOODS = [
    // 🥩 肉蛋海鲜 / 豆制品 (meat) - 26 items
    { cat: 'meat', name: '鸡胸肉', unit: '约150g熟', cal: 248, protein: 46.5, carb: 0, fat: 5.3 },
    { cat: 'meat', name: '即食鸡胸肉', unit: '1包100g', cal: 135, protein: 25, carb: 2, fat: 2.5 },
    { cat: 'meat', name: '瘦牛肉', unit: '约150g熟', cal: 270, protein: 40.5, carb: 0, fat: 11.3 },
    { cat: 'meat', name: '卤牛肉', unit: '约100g', cal: 185, protein: 29, carb: 2, fat: 6.5 },
    { cat: 'meat', name: '牛排(西冷)', unit: '约150g熟', cal: 295, protein: 38, carb: 0, fat: 15 },
    { cat: 'meat', name: '牛排(菲力)', unit: '约150g熟', cal: 255, protein: 40, carb: 0, fat: 9.5 },
    { cat: 'meat', name: '去皮鸡腿', unit: '约150g熟', cal: 278, protein: 39, carb: 0, fat: 12 },
    { cat: 'meat', name: '烤鸡翅中', unit: '2个约80g', cal: 190, protein: 14, carb: 2, fat: 14 },
    { cat: 'meat', name: '瘦猪肉', unit: '约150g熟', cal: 255, protein: 34, carb: 0, fat: 13 },
    { cat: 'meat', name: '猪里脊', unit: '约150g熟', cal: 215, protein: 36, carb: 0, fat: 7.5 },
    { cat: 'meat', name: '鸭胸肉', unit: '约150g熟', cal: 240, protein: 36, carb: 0, fat: 10 },
    { cat: 'meat', name: '羊肉卷', unit: '约100g', cal: 205, protein: 19, carb: 0, fat: 14 },
    { cat: 'meat', name: '虾仁', unit: '约150g熟', cal: 150, protein: 31, carb: 0.5, fat: 1.8 },
    { cat: 'meat', name: '白灼基围虾', unit: '约10只', cal: 115, protein: 24, carb: 0, fat: 1.5 },
    { cat: 'meat', name: '鳕鱼', unit: '约150g熟', cal: 132, protein: 29, carb: 0, fat: 1.2 },
    { cat: 'meat', name: '三文鱼', unit: '约120g熟', cal: 245, protein: 26, carb: 0, fat: 15 },
    { cat: 'meat', name: '清蒸鲈鱼', unit: '约150g肉', cal: 165, protein: 30, carb: 0, fat: 4.5 },
    { cat: 'meat', name: '巴沙鱼柳', unit: '约150g', cal: 125, protein: 24, carb: 0, fat: 2.5 },
    { cat: 'meat', name: '鱿鱼/花甲', unit: '约150g', cal: 120, protein: 22, carb: 2, fat: 1.5 },
    { cat: 'meat', name: '水浸金枪鱼', unit: '1罐100g', cal: 115, protein: 25, carb: 0, fat: 1.5 },
    { cat: 'meat', name: '水煮蛋', unit: '1个', cal: 72, protein: 6.3, carb: 0.5, fat: 4.8 },
    { cat: 'meat', name: '水煮蛋白', unit: '1个', cal: 17, protein: 3.6, carb: 0.2, fat: 0 },
    { cat: 'meat', name: '荷包蛋(少油)', unit: '1个', cal: 95, protein: 6.3, carb: 0.5, fat: 7.5 },
    { cat: 'meat', name: '北豆腐/老豆腐', unit: '约150g', cal: 145, protein: 16, carb: 3, fat: 7 },
    { cat: 'meat', name: '豆干/千张', unit: '约100g', cal: 170, protein: 18, carb: 5, fat: 8.5 },
    { cat: 'meat', name: '毛豆仁', unit: '约100g', cal: 125, protein: 13, carb: 10, fat: 5 },

    // 🥦 蔬菜 (veg) - 22 items
    { cat: 'veg', name: '西兰花', unit: '约150g', cal: 52, protein: 4.2, carb: 10, fat: 0.5 },
    { cat: 'veg', name: '黄瓜', unit: '1根约150g', cal: 24, protein: 1.2, carb: 4.5, fat: 0.3 },
    { cat: 'veg', name: '番茄', unit: '1个约150g', cal: 27, protein: 1.2, carb: 5.8, fat: 0.2 },
    { cat: 'veg', name: '圣女果', unit: '约100g', cal: 22, protein: 0.9, carb: 4.8, fat: 0.2 },
    { cat: 'veg', name: '生菜/油麦菜', unit: '约150g', cal: 25, protein: 1.8, carb: 4, fat: 0.3 },
    { cat: 'veg', name: '菠菜', unit: '约150g', cal: 35, protein: 4.2, carb: 5.4, fat: 0.5 },
    { cat: 'veg', name: '小白菜/上海青', unit: '约150g', cal: 24, protein: 2.2, carb: 4, fat: 0.3 },
    { cat: 'veg', name: '空心菜/菜心', unit: '约150g', cal: 30, protein: 2.5, carb: 4.5, fat: 0.4 },
    { cat: 'veg', name: '卷心菜/包菜', unit: '约150g', cal: 36, protein: 2.1, carb: 7, fat: 0.3 },
    { cat: 'veg', name: '娃娃菜/大白菜', unit: '约150g', cal: 22, protein: 1.8, carb: 4, fat: 0.2 },
    { cat: 'veg', name: '花菜/菜花', unit: '约150g', cal: 38, protein: 3, carb: 7, fat: 0.3 },
    { cat: 'veg', name: '芦笋', unit: '约120g', cal: 26, protein: 2.8, carb: 4.5, fat: 0.2 },
    { cat: 'veg', name: '秋葵', unit: '约100g', cal: 33, protein: 2, carb: 7, fat: 0.2 },
    { cat: 'veg', name: '西葫芦', unit: '约150g', cal: 26, protein: 1.5, carb: 5, fat: 0.2 },
    { cat: 'veg', name: '茄子(蒸/少油)', unit: '约150g', cal: 38, protein: 1.6, carb: 8.5, fat: 0.3 },
    { cat: 'veg', name: '彩椒/青椒', unit: '约120g', cal: 32, protein: 1.2, carb: 7, fat: 0.3 },
    { cat: 'veg', name: '洋葱', unit: '约100g', cal: 40, protein: 1.1, carb: 9, fat: 0.1 },
    { cat: 'veg', name: '胡萝卜', unit: '约100g', cal: 41, protein: 1, carb: 9.6, fat: 0.2 },
    { cat: 'veg', name: '香菇/菌菇', unit: '约100g', cal: 28, protein: 2.5, carb: 5, fat: 0.3 },
    { cat: 'veg', name: '金针菇/杏鲍菇', unit: '约100g', cal: 32, protein: 2.4, carb: 6, fat: 0.3 },
    { cat: 'veg', name: '木耳/海带', unit: '约100g泡发', cal: 25, protein: 1.5, carb: 5, fat: 0.2 },
    { cat: 'veg', name: '炒蔬菜(少油)', unit: '1盘', cal: 110, protein: 4, carb: 10, fat: 6 },

    // 🍎 水果 (fruit) - 18 items
    { cat: 'fruit', name: '苹果', unit: '1个约180g', cal: 94, protein: 0.5, carb: 24.5, fat: 0.3 },
    { cat: 'fruit', name: '香蕉', unit: '1根约120g', cal: 107, protein: 1.3, carb: 27, fat: 0.3 },
    { cat: 'fruit', name: '蓝莓', unit: '约100g', cal: 57, protein: 0.7, carb: 14.5, fat: 0.3 },
    { cat: 'fruit', name: '草莓', unit: '约100g', cal: 32, protein: 0.7, carb: 7.7, fat: 0.3 },
    { cat: 'fruit', name: '橙子/橘子', unit: '1个约150g', cal: 70, protein: 1.3, carb: 17.5, fat: 0.2 },
    { cat: 'fruit', name: '猕猴桃', unit: '1个约90g', cal: 55, protein: 1, carb: 13, fat: 0.5 },
    { cat: 'fruit', name: '梨', unit: '1个约180g', cal: 90, protein: 0.6, carb: 23, fat: 0.2 },
    { cat: 'fruit', name: '桃子', unit: '1个约150g', cal: 58, protein: 1.2, carb: 14, fat: 0.2 },
    { cat: 'fruit', name: '西柚/柚子', unit: '约200g果肉', cal: 76, protein: 1.5, carb: 18, fat: 0.2 },
    { cat: 'fruit', name: '火龙果', unit: '半个约180g', cal: 95, protein: 2, carb: 22, fat: 0.4 },
    { cat: 'fruit', name: '西瓜', unit: '约200g果肉', cal: 60, protein: 1.2, carb: 15, fat: 0.2 },
    { cat: 'fruit', name: '哈密瓜/甜瓜', unit: '约200g', cal: 68, protein: 1.2, carb: 16, fat: 0.3 },
    { cat: 'fruit', name: '葡萄/提子', unit: '约100g', cal: 68, protein: 0.6, carb: 17, fat: 0.2 },
    { cat: 'fruit', name: '车厘子/樱桃', unit: '约100g', cal: 63, protein: 1.1, carb: 16, fat: 0.2 },
    { cat: 'fruit', name: '芒果', unit: '约150g果肉', cal: 90, protein: 1.2, carb: 22, fat: 0.5 },
    { cat: 'fruit', name: '菠萝', unit: '约150g', cal: 72, protein: 0.8, carb: 18, fat: 0.2 },
    { cat: 'fruit', name: '牛油果', unit: '半个约75g', cal: 120, protein: 1.5, carb: 6, fat: 11 },
    { cat: 'fruit', name: '树莓/黑莓', unit: '约100g', cal: 46, protein: 1.2, carb: 10, fat: 0.5 },

    // 🍚 主食粗粮 (carb) - 18 items
    { cat: 'carb', name: 'Nutri-Brex', unit: '1块15g', cal: 53, protein: 1.8, carb: 10, fat: 0.2 },
    { cat: 'carb', name: '米饭', unit: '1碗150g熟', cal: 175, protein: 4, carb: 39, fat: 0.5 },
    { cat: 'carb', name: '杂粮饭', unit: '1碗150g熟', cal: 165, protein: 4.5, carb: 35, fat: 0.8 },
    { cat: 'carb', name: '糙米饭', unit: '1碗150g熟', cal: 168, protein: 3.8, carb: 35, fat: 1.3 },
    { cat: 'carb', name: '燕麦片', unit: '约40g干', cal: 152, protein: 5.4, carb: 26, fat: 2.8 },
    { cat: 'carb', name: '红薯/紫薯', unit: '约150g', cal: 130, protein: 2, carb: 30, fat: 0.2 },
    { cat: 'carb', name: '玉米', unit: '1根约150g', cal: 145, protein: 4.5, carb: 30, fat: 1.8 },
    { cat: 'carb', name: '土豆', unit: '约150g', cal: 116, protein: 3, carb: 26, fat: 0.2 },
    { cat: 'carb', name: '山药', unit: '约150g', cal: 85, protein: 2.5, carb: 19, fat: 0.2 },
    { cat: 'carb', name: '芋头/南瓜', unit: '约150g', cal: 78, protein: 2, carb: 18, fat: 0.2 },
    { cat: 'carb', name: '全麦面包', unit: '1片约35g', cal: 88, protein: 3.5, carb: 16, fat: 1.2 },
    { cat: 'carb', name: '欧包/贝果', unit: '1个约100g', cal: 265, protein: 9.5, carb: 52, fat: 2 },
    { cat: 'carb', name: '荞麦面', unit: '约70g干', cal: 235, protein: 9, carb: 48, fat: 1.2 },
    { cat: 'carb', name: '意大利面', unit: '约70g干', cal: 250, protein: 9, carb: 50, fat: 1.2 },
    { cat: 'carb', name: '挂面/乌冬', unit: '1份约200g熟', cal: 230, protein: 6.5, carb: 48, fat: 1 },
    { cat: 'carb', name: '藜麦', unit: '约150g熟', cal: 180, protein: 6.6, carb: 32, fat: 2.9 },
    { cat: 'carb', name: '馒头', unit: '1个约100g', cal: 223, protein: 7, carb: 47, fat: 1.1 },
    { cat: 'carb', name: '小米粥/白粥', unit: '1碗250ml', cal: 115, protein: 2.5, carb: 24, fat: 0.5 },

    // 🥛 奶/饮品 (dairy) - 13 items
    { cat: 'dairy', name: '无糖希腊酸奶', unit: '1杯150g', cal: 105, protein: 13.5, carb: 6, fat: 3 },
    { cat: 'dairy', name: '普通风味酸奶', unit: '1杯150g', cal: 135, protein: 4.5, carb: 19, fat: 4 },
    { cat: 'dairy', name: '无糖原味酸奶', unit: '1杯135g', cal: 98, protein: 5.5, carb: 7.5, fat: 5 },
    { cat: 'dairy', name: '脱脂纯牛奶', unit: '1盒250ml', cal: 85, protein: 8.5, carb: 12, fat: 0 },
    { cat: 'dairy', name: '低脂纯牛奶', unit: '1盒250ml', cal: 112, protein: 8.8, carb: 12, fat: 3.3 },
    { cat: 'dairy', name: '全脂纯牛奶', unit: '1盒250ml', cal: 160, protein: 8.2, carb: 12, fat: 9 },
    { cat: 'dairy', name: '无糖豆浆', unit: '1杯250ml', cal: 65, protein: 6.5, carb: 4, fat: 2.5 },
    { cat: 'dairy', name: '乳清蛋白粉', unit: '1勺30g', cal: 120, protein: 24, carb: 2, fat: 1.5 },
    { cat: 'dairy', name: '植物蛋白粉', unit: '1勺30g', cal: 115, protein: 22, carb: 3, fat: 2 },
    { cat: 'dairy', name: '美式咖啡', unit: '1杯无糖', cal: 15, protein: 0.5, carb: 2, fat: 0 },
    { cat: 'dairy', name: '拿铁(无糖)', unit: '1杯', cal: 165, protein: 9, carb: 14, fat: 8 },
    { cat: 'dairy', name: '生椰拿铁', unit: '1杯不另加糖', cal: 210, protein: 3, carb: 18, fat: 14 },
    { cat: 'dairy', name: '无糖茶/气泡水', unit: '1瓶', cal: 0, protein: 0, carb: 0, fat: 0 },

    // 🍱 餐食/坚果/酒水 (other) - 15 items
    { cat: 'other', name: '咖喱饭(标准)', unit: '1盘', cal: 780, protein: 24, carb: 105, fat: 28 },
    { cat: 'other', name: '咖喱饭(控油多肉)', unit: '1盘', cal: 650, protein: 48, carb: 68, fat: 18 },
    { cat: 'other', name: '牛肉盖浇饭', unit: '1碗', cal: 620, protein: 28, carb: 76, fat: 22 },
    { cat: 'other', name: '鸡腿便当(去皮)', unit: '1盒', cal: 580, protein: 36, carb: 68, fat: 16 },
    { cat: 'other', name: '沙拉轻食碗', unit: '1碗少酱', cal: 380, protein: 26, carb: 32, fat: 15 },
    { cat: 'other', name: '牛肉拉面', unit: '1碗少汤', cal: 520, protein: 22, carb: 74, fat: 14 },
    { cat: 'other', name: '水饺(猪肉韭菜)', unit: '10个约220g', cal: 460, protein: 18, carb: 52, fat: 20 },
    { cat: 'other', name: '肉包子', unit: '1个约100g', cal: 230, protein: 8, carb: 30, fat: 8.5 },
    { cat: 'other', name: '坚果(混合)', unit: '1小把15g', cal: 95, protein: 3, carb: 3, fat: 8.5 },
    { cat: 'other', name: '巴旦木/杏仁', unit: '10颗约12g', cal: 72, protein: 2.5, carb: 2.4, fat: 6 },
    { cat: 'other', name: '核桃', unit: '2颗仁约14g', cal: 92, protein: 2.1, carb: 1.9, fat: 9.1 },
    { cat: 'other', name: '黑巧克力(85%)', unit: '2小块10g', cal: 58, protein: 1, carb: 3, fat: 4.5 },
    { cat: 'other', name: '花生酱(无糖)', unit: '1勺15g', cal: 92, protein: 4, carb: 3, fat: 7.5 },
    { cat: 'other', name: '干红/威士忌', unit: '1杯', cal: 120, protein: 0, carb: 3, fat: 0, alcohol: 1 },
    { cat: 'other', name: '啤酒', unit: '1听500ml', cal: 215, protein: 2, carb: 18, fat: 0, alcohol: 1 }
  ];

  let activeFoodCat = '';
  let foodLibQuery = '';

  // Built-in branded food lookup library (works offline without any API key)
  const BRAND_FOODS = [
    { brand: 'Sanitarium', name: 'Nutri-Brex 无添加糖全麦脆片', weight: '1块 (15g)', cal: 53, protein: 1.8, carb: 10, fat: 0.2, kw: 'nutri brex weet bix 麦片 全麦' },
    { brand: '光明如实', name: '如实纯净发酵乳（不加糖）', weight: '1杯 (135g)', cal: 103, protein: 5.5, carb: 7.6, fat: 5.5, kw: '光明 如实 酸奶 无糖' },
    { brand: '简爱', name: '简爱 0%蔗糖酸奶', weight: '1杯 (135g)', cal: 95, protein: 5.4, carb: 7.2, fat: 4.8, kw: '简爱 无糖 0蔗糖 酸奶' },
    { brand: '达能 Oikos', name: 'Oikos 无糖希腊酸奶', weight: '1杯 (150g)', cal: 100, protein: 15, carb: 5, fat: 0, kw: 'oikos 希腊酸奶 高蛋白 无糖' },
    { brand: '卡士', name: '卡士 007 / 原味鲜酪乳', weight: '1杯 (125g)', cal: 120, protein: 4.4, carb: 15, fat: 4.6, kw: '卡士 酸奶' },
    { brand: '安慕希', name: '安慕希 原味常温酸奶', weight: '1瓶 (205g)', cal: 190, protein: 6.4, carb: 26, fat: 6.6, kw: '安慕希 伊利 酸奶' },
    { brand: '优诺', name: '优诺 高蛋白无糖希腊酸奶', weight: '1杯 (150g)', cal: 112, protein: 12, carb: 6.5, fat: 4.2, kw: '优诺 希腊酸奶' },
    { brand: '雀巢', name: '雀巢 高钙脱脂牛奶', weight: '1盒 (250ml)', cal: 85, protein: 8.5, carb: 12.2, fat: 0, kw: '雀巢 脱脂 牛奶' },
    { brand: '三元', name: '三元 极致低脂纯牛奶', weight: '1盒 (250ml)', cal: 110, protein: 8.8, carb: 12, fat: 3.3, kw: '三元 低脂 牛奶' },
    { brand: '瑞幸 Luckin', name: '标准美式（无糖）', weight: '大杯 (450ml)', cal: 15, protein: 0.5, carb: 2, fat: 0, kw: '瑞幸 luckin 美式 咖啡' },
    { brand: '瑞幸 Luckin', name: '生椰拿铁（不另加糖）', weight: '大杯 (450ml)', cal: 210, protein: 3, carb: 18, fat: 14, kw: '瑞幸 luckin 生椰拿铁 拿铁' },
    { brand: '瑞幸 Luckin', name: '拿铁（不另加糖/常规奶）', weight: '大杯 (450ml)', cal: 185, protein: 9.5, carb: 15, fat: 9.5, kw: '瑞幸 luckin 拿铁 咖啡' },
    { brand: '星巴克', name: '美式咖啡（无糖）', weight: '大杯 (473ml)', cal: 15, protein: 1, carb: 2, fat: 0, kw: '星巴克 starbucks 美式' },
    { brand: '星巴克', name: '脱脂拿铁（无糖）', weight: '大杯 (473ml)', cal: 130, protein: 13, carb: 18, fat: 0.5, kw: '星巴克 starbucks 拿铁 脱脂' },
    { brand: 'ON 欧普特蒙', name: '金标乳清蛋白粉', weight: '1勺 (30.4g)', cal: 120, protein: 24, carb: 3, fat: 1.5, kw: 'on 欧普特蒙 金标 蛋白粉 乳清' },
    { brand: 'Myprotein', name: 'Impact 乳清蛋白粉', weight: '1勺 (30g)', cal: 114, protein: 21, carb: 1.5, fat: 2.1, kw: 'myprotein mp 蛋白粉 乳清' },
    { brand: '康比特', name: '乳清蛋白粉', weight: '1勺 (30g)', cal: 118, protein: 23, carb: 2.5, fat: 1.8, kw: '康比特 蛋白粉' },
    { brand: '全家 / 罗森', name: '即食鸡胸肉（原味/黑椒）', weight: '1包 (100g)', cal: 135, protein: 25, carb: 2, fat: 2.5, kw: '全家 罗森 711 便利店 鸡胸肉' },
    { brand: '全家 / 7-11', name: '茶叶蛋 / 卤蛋', weight: '2个 (100g)', cal: 145, protein: 12.6, carb: 1.5, fat: 9.8, kw: '全家 711 便利店 茶叶蛋 卤蛋' },
    { brand: '全家 / 7-11', name: '金枪鱼沙拉饭团', weight: '1个 (110g)', cal: 205, protein: 6.8, carb: 34, fat: 4.5, kw: '全家 711 饭团 金枪鱼' },
    { brand: '山姆 / 好市多', name: '美式烤鸡腿', weight: '1只 (200g去骨约140g)', cal: 290, protein: 32, carb: 2, fat: 17, kw: '山姆 好市多 costco 烤鸡 烤鸡腿' },
    { brand: '麦当劳', name: '板烧鸡腿堡', weight: '1个 (180g)', cal: 400, protein: 24, carb: 36, fat: 17, kw: '麦当劳 mcd 板烧 汉堡' },
    { brand: '麦当劳', name: '双层吉士汉堡', weight: '1个 (175g)', cal: 450, protein: 25, carb: 33, fat: 24, kw: '麦当劳 mcd 吉士 汉堡' },
    { brand: '麦当劳', name: '麦辣鸡腿堡', weight: '1个 (195g)', cal: 510, protein: 22, carb: 46, fat: 26, kw: '麦当劳 mcd 麦辣' },
    { brand: '肯德基', name: '新奥尔良烤鸡腿堡', weight: '1个 (190g)', cal: 430, protein: 22, carb: 42, fat: 19, kw: '肯德基 kfc 新奥尔良 烤鸡腿' },
    { brand: '赛百味 Subway', name: '6寸烤鸡肉全麦三明治', weight: '6寸 (240g)', cal: 315, protein: 24, carb: 42, fat: 5.5, kw: '赛百味 subway 烤鸡 三明治' },
    { brand: '赛百味 Subway', name: '6寸金枪鱼三明治(少酱)', weight: '6寸 (250g)', cal: 380, protein: 21, carb: 41, fat: 14, kw: '赛百味 subway 金枪鱼' },
    { brand: '好侍 / 咖喱块', name: '家常咖喱饭（标准）', weight: '1盘 (约450g)', cal: 780, protein: 24, carb: 105, fat: 28, kw: '好侍 咖喱 咖喱饭' },
    { brand: '好侍 / 咖喱块', name: '家常咖喱饭（多肉控油）', weight: '1盘 (约420g)', cal: 650, protein: 48, carb: 68, fat: 18, kw: '好侍 咖喱 咖喱饭' },
    { brand: '青岛 / 喜力 / 科罗娜', name: '啤酒', weight: '1听/瓶 (500ml)', cal: 215, protein: 2, carb: 18, fat: 0, alcohol: 1, kw: '青岛 喜力 科罗娜 百威 啤酒' },
    { brand: '干红 / 威士忌', name: '干红葡萄酒或纯威士忌', weight: '1杯 (150ml红/45ml烈)', cal: 120, protein: 0, carb: 3, fat: 0, alcohol: 1, kw: '干红 葡萄酒 威士忌 奔富 麦卡伦 应酬 酒' }
  ];

  const SCENARIOS = [
    {
      id: 'drinking',
      icon: '🍻',
      title: '今晚有应酬喝酒',
      sub: '提前垫蛋白 + 控糖酒 + 不内疚',
      headline: '应酬喝酒控损方案（不需要拒绝社交）',
      steps: [
        {
          tag: '去之前（最重要）',
          text: '出门前 <strong>30–60 分钟</strong>先喝 1 勺蛋白粉或吃 2–3 个蛋白/瘦肉（补足 30g 蛋白），护胃又能防止醉意下狂吃油炸和主食。'
        },
        {
          tag: '酒桌上怎么选',
          text: '菜品优先 <strong>清蒸鱼、白灼虾、凉拌牛肉、毛豆、拍黄瓜</strong>；避开红烧/糖醋/勾芡。酒类优先 <strong>威士忌加冰/苏打水、干红</strong>，少喝啤酒。'
        },
        {
          tag: '第二天恢复',
          text: '体重涨 1–2kg 多半是<strong>储水</strong>！不要绝食惩罚自己，多喝 500ml 水 + 照常 2 餐高蛋白 + 散步 1 万步，2 天内回落。'
        }
      ],
      quickAction: { label: '快捷记入：干红/威士忌 1 杯', food: { name: '干红/威士忌 1杯', cal: 120, protein: 0, carb: 3, fat: 0, alcohol: 1 }, slot: 'extra' }
    },
    {
      id: 'curry',
      icon: '🍛',
      title: '吃咖喱饭 / 外食快餐',
      sub: '双重碳水 + 隐形油脂补救',
      headline: '外食 / 咖喱饭 / 盖浇饭也能稳住体脂',
      steps: [
        {
          tag: '主食做减法',
          text: '咖喱里已有土豆，米饭就只吃 <strong>平平一碗（约 150g 熟）</strong>；面条/粉类少喝汤、多留几口主食。'
        },
        {
          tag: '蛋白做加法',
          text: '外食肉通常不够！直接单加 <strong>1 份卤鸡腿(去皮)/牛肉/2个卤蛋</strong>，或睡前补 1 勺蛋白粉，把全天拉回 145–155g。'
        },
        {
          tag: '汤汁不泡饭',
          text: '只捞肉和菜吃，咖喱块含棕榈油和面粉，少拌汤汁一顿就能省下 <strong>150–250 kcal</strong>。'
        }
      ],
      quickAction: { label: '快捷记入：控油多肉版咖喱饭', food: { name: '咖喱饭(控油多肉版)', cal: 650, protein: 48, carb: 68, fat: 18 }, slot: 'meal2' }
    },
    {
      id: 'busy',
      icon: '⏱️',
      title: '忙到没空做饭 / 只有2餐',
      sub: '便利店 3 分钟高蛋白拼盘',
      headline: '零开火便利店方案（3 分钟吃够 40g 蛋白）',
      steps: [
        {
          tag: '组合 A（最稳）',
          text: '<strong>即食鸡胸肉 1 包 + 茶叶蛋 2 个 + 无糖豆浆 1 瓶</strong>，再配 1 根玉米或 2 块 Nutri-Brex（约 40g 蛋白 / 450 kcal）。'
        },
        {
          tag: '组合 B（轻口）',
          text: '<strong>无糖希腊酸奶 1 杯 + 乳清蛋白粉 1 勺 + 全麦三明治（不加沙拉酱）</strong>，快捷又不撑肚子。'
        },
        {
          tag: '避坑提醒',
          text: '少买香肠、关东煮油炸丸子和调味酸奶——看似清淡，其实蛋白极低、脂肪和钠爆表。'
        }
      ],
      quickAction: { label: '快捷记入：蛋白粉 1 勺', food: { name: '乳清蛋白粉 1勺', cal: 120, protein: 24, carb: 2, fat: 1.5 }, slot: 'snack' }
    },
    {
      id: 'travel',
      icon: '✈️',
      title: '出差 / 酒店无单杠',
      sub: '徒手维持训练 + 酒店早餐',
      headline: '出差不掉肌：酒店 20 分钟替代计划',
      steps: [
        {
          tag: '酒店早餐',
          text: '<strong>3–4 个水煮蛋/煎蛋 + 1 杯无糖牛奶/酸奶 + 1 份蔬菜 + 少量粗粮</strong>，忽略酥皮面包和炒面。'
        },
        {
          tag: '没有单杠练背',
          text: '用<strong>浴巾门框划船 / 仰卧地板划船</strong> 4×15 + <strong>俯卧 Y-T-W 激活</strong>，搭配俯卧撑和保加利亚分腿蹲。'
        },
        {
          tag: '拉高步数',
          text: '机场/车站多走少坐，保持每天 8,000 步以上，回来体脂几乎不会反弹。'
        }
      ],
      quickAction: { label: '快捷记入：水煮全蛋 2 个', food: { name: '水煮全蛋 2个', cal: 144, protein: 12.6, carb: 1, fat: 9.6 }, slot: 'meal1' }
    },
    {
      id: 'overate',
      icon: '🍰',
      title: '不小心吃撑 / 聚餐高油',
      sub: '别断食，顺势做“轻回收”',
      headline: '吃超了怎么办？稳住心态比饿一天更有效',
      steps: [
        {
          tag: '禁止惩罚性绝食',
          text: '第二天饿一天只会让你暴食风险飙升、同时掉肌肉。<strong>一顿吃多不会立刻长脂肪</strong>，长胖靠的是连续超标。'
        },
        {
          tag: '下一餐怎么调',
          text: '把下一餐主食减半，保留<strong>纯瘦肉 150–200g + 一大盘水煮/清炒绿叶菜</strong>，轻松把全天/隔天均值拉回来。'
        },
        {
          tag: '加一点活动量',
          text: '当晚或次日多走 <strong>3,000 步（约 25 分钟）</strong>，刚好把多出来的糖原消耗在肌肉里。'
        }
      ],
      quickAction: { label: '快捷记入：炒蔬菜一大盘(少油)', food: { name: '炒蔬菜一大盘(少油)', cal: 110, protein: 4, carb: 10, fat: 6 }, slot: 'meal2' }
    },
    {
      id: 'nowhey',
      icon: '🥛',
      title: '没有蛋白粉怎么替',
      sub: '天然食物凑够 30–35g 蛋白',
      headline: '家里没蛋白粉时的天然等量替代',
      steps: [
        {
          tag: '第一餐替代',
          text: '酸奶 + Nutri-Brex 旁边直接加 <strong>2 个全蛋 + 3 个蛋白</strong>（共约 23g 蛋白），再把酸奶换成无糖希腊款，轻松破 40g。'
        },
        {
          tag: '下午加餐替代',
          text: '<strong>100g 即食鸡胸肉</strong> 或 <strong>1 罐水浸金枪鱼</strong> 或 <strong>1 盒卤牛肉（约 100g）</strong>，直接顶 1 勺多蛋白粉。'
        },
        {
          tag: '便宜又省心',
          text: '冰冻虾仁、鸡蛋、瘦牛肉片提前分装好，晚上下锅 5 分钟就能补齐。'
        }
      ],
      quickAction: { label: '快捷记入：鸡胸肉 200g(熟)', food: { name: '鸡胸肉 200g(熟)', cal: 330, protein: 62, carb: 0, fat: 7 }, slot: 'meal2' }
    }
  ];

  // State
  let store = loadStore();
  let currentDate = todayStr();
  let activeScenario = 'drinking';
  let timerSec = 90;
  let timerRemaining = 90;
  let timerInterval = null;
  let pendingPhoto = null; // { aiBase64, mimeType, thumbUrl }
  let pendingResult = null;

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function shiftDate(dateStr, delta) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + delta);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function weekdayName(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const names = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return names[new Date(y, m - 1, d).getDay()];
  }

  function defaultTypeForDate(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return DEFAULT_WEEK_PLAN[new Date(y, m - 1, d).getDay()] || 'rest';
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          days: parsed.days || {},
          myFoods: Array.isArray(parsed.myFoods) ? parsed.myFoods : []
        };
      }
    } catch (e) {
      console.warn('loadStore failed', e);
    }
    return {
      settings: { ...DEFAULT_SETTINGS },
      days: {},
      myFoods: []
    };
  }

  function saveStore() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function getDay(dateStr) {
    if (!store.days[dateStr]) {
      store.days[dateStr] = {
        workoutType: defaultTypeForDate(dateStr),
        checkedIn: false,
        water: 0,
        steps: '',
        sleep: '',
        weight: '',
        waist: '',
        notes: '',
        sets: {}, // exerciseId: [{done, weight, reps}]
        foods: { meal1: [], snack: [], meal2: [], extra: [] }
      };
    }
    const day = store.days[dateStr];
    if (!day.foods) day.foods = { meal1: [], snack: [], meal2: [], extra: [] };
    if (!day.sets) day.sets = {};
    if (!day.customExercises) day.customExercises = [];
    if (!day.workoutType) day.workoutType = defaultTypeForDate(dateStr);
    if (!day.workoutMode) day.workoutMode = WORKOUTS[day.workoutType]?.mode === 'gym' ? 'gym' : 'bodyweight';
    return day;
  }

  function getDayExercises(day) {
    const w = WORKOUTS[day.workoutType] || WORKOUTS.rest;
    const custom = (day.customExercises || []).filter(c => !c.type || c.type === day.workoutType);
    return [...w.exercises, ...custom];
  }

  function ensureExerciseSets(day, ex) {
    if (!day.sets[ex.id] || day.sets[ex.id].length !== ex.sets) {
      const prev = day.sets[ex.id] || [];
      day.sets[ex.id] = Array.from({ length: ex.sets }, (_, i) => ({
        done: prev[i]?.done || false,
        weight: prev[i]?.weight ?? ex.defaultWeight,
        reps: prev[i]?.reps ?? ex.defaultReps
      }));
    }
    return day.sets[ex.id];
  }

  function getTargets(day) {
    const isStrength = ['strengthA', 'strengthB', 'gymChest', 'gymBack', 'gymShoulders', 'gymLegs', 'functional', 'climbPull'].includes(day.workoutType);
    return {
      cal: isStrength ? Number(store.settings.calTrain) : Number(store.settings.calRest),
      protein: Number(store.settings.protein),
      carb: isStrength ? Number(store.settings.carbTrain) : Number(store.settings.carbRest),
      fat: Number(store.settings.fat),
      water: Number(store.settings.water),
      steps: Number(store.settings.steps),
      sleep: Number(store.settings.sleep)
    };
  }

  function calcNutrition(day) {
    let cal = 0, protein = 0, carb = 0, fat = 0, alcohol = 0;
    Object.values(day.foods).forEach(list => {
      list.forEach(item => {
        cal += Number(item.cal) || 0;
        protein += Number(item.protein) || 0;
        carb += Number(item.carb) || 0;
        fat += Number(item.fat) || 0;
        alcohol += Number(item.alcohol) || 0;
      });
    });
    return {
      cal: Math.round(cal),
      protein: Math.round(protein * 10) / 10,
      carb: Math.round(carb * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      alcohol
    };
  }

  function estimateSetCalories(ex, setObj) {
    if (!setObj?.done) return { kcal: 0, vol: 0 };
    const bw = Number(store.settings.goalWeight ? 82 : 82);
    const wRaw = String(setObj.weight ?? '').trim();
    const rRaw = String(setObj.reps ?? '').trim();
    const id = `${ex.id || ''} ${ex.name || ''}`;

    // Timed cardio (minutes)
    if (rRaw.includes('分')) {
      const mins = parseFloat(rRaw) || 0;
      const rate = /拉伸|mobility/.test(id) ? 3.2 : 7.8; // ~82kg Zone 2 vs mobility
      return { kcal: mins * rate, vol: 0 };
    }
    // Walking steps
    if (/\d{4,}/.test(rRaw) || /walk|散步/.test(id)) {
      const steps = parseFloat(rRaw) || 0;
      return { kcal: steps * 0.04, vol: 0 };
    }
    // Sleep recovery
    if (rRaw.includes('h') || /sleep|早睡/.test(id)) {
      return { kcal: 0, vol: 0 };
    }
    // Timed isometric hold (seconds)
    if (rRaw.includes('s') || rRaw.includes('秒')) {
      const secs = parseFloat(rRaw) || 35;
      return { kcal: (secs / 40) * 5.2, vol: 0 };
    }

    const reps = Math.max(1, parseFloat(rRaw) || 10);
    // Calculate load in kg
    let addedKg = 0;
    let totalLoadKg = 0;
    if (wRaw.startsWith('+')) {
      addedKg = parseFloat(wRaw.slice(1)) || 0;
      totalLoadKg = bw + addedKg;
    } else if (/自重|轻松|日常|放松|恢复|自选/.test(wRaw)) {
      totalLoadKg = bw * 0.65;
    } else {
      const num = parseFloat(wRaw) || 0;
      addedKg = num;
      totalLoadKg = num;
    }

    const isCompound = /pullup|引体|squat|深蹲|lunge|分腿|箭步|弓步|hinge|硬拉|摆荡|bench|卧推|press|倒蹬|推举|row|划船|pulldown|下拉|dip|臂屈伸|farmers|农夫|burpee|波比/.test(id);
    const basePerRep = isCompound ? 0.68 : 0.36;
    const loadBonus = wRaw.startsWith('+')
      ? addedKg * 0.015
      : (/自重/.test(wRaw) ? 0 : Math.min(80, addedKg) * 0.008);
    // Include realistic metabolic + EPOC estimate per working set
    const kcal = (basePerRep + loadBonus) * reps + (isCompound ? 3.2 : 1.6);
    const vol = wRaw.startsWith('+')
      ? (bw + addedKg) * reps
      : (/自重/.test(wRaw) ? bw * 0.6 * reps : totalLoadKg * reps);
    return { kcal, vol };
  }

  function getExerciseById(day, exId) {
    for (const key of Object.keys(WORKOUTS)) {
      const found = WORKOUTS[key].exercises.find(e => e.id === exId);
      if (found) return { ex: found, planLabel: WORKOUTS[key].label };
    }
    const custom = (day.customExercises || []).find(c => c.id === exId);
    if (custom) return { ex: custom, planLabel: '自定义' };
    return null;
  }

  function calcWorkoutStats(day) {
    const w = WORKOUTS[day.workoutType] || WORKOUTS.rest;
    const exercises = getDayExercises(day);
    // Ensure sets exist for the currently viewed plan
    exercises.forEach(ex => ensureExerciseSets(day, ex));

    // Aggregate completed sets across ALL plans + custom exercises (free mix-and-match!)
    let doneSets = 0;
    let burnedKcal = 0;
    let totalVolume = 0;
    const completedSummary = [];
    const seenIds = new Set();

    Object.entries(day.sets || {}).forEach(([exId, sets]) => {
      if (!Array.isArray(sets)) return;
      const doneArr = sets.filter(s => s && s.done);
      if (doneArr.length === 0) return;
      seenIds.add(exId);
      const meta = getExerciseById(day, exId);
      const exObj = meta?.ex || { id: exId, name: exId };
      doneSets += doneArr.length;
      let exKcal = 0;
      doneArr.forEach(s => {
        const est = estimateSetCalories(exObj, s);
        burnedKcal += est.kcal;
        totalVolume += est.vol;
        exKcal += est.kcal;
      });
      completedSummary.push({
        id: exId,
        name: exObj.name,
        planLabel: meta?.planLabel || '混搭',
        done: doneArr.length,
        kcal: Math.round(exKcal)
      });
    });

    // Missing exercises from current plan (helpful suggestions when goal isn't hit yet)
    const missingExercises = [];
    exercises.forEach(ex => {
      const sets = day.sets[ex.id] || [];
      const d = sets.filter(s => s.done).length;
      if (d < sets.length) missingExercises.push(`${ex.name} (还差 ${sets.length - d} 组)`);
    });

    const isRestLike = day.workoutType === 'rest' || day.workoutType === 'cardio';
    const userGoalSets = Number(store.settings.setsTarget) || 16;
    const currentPlanSets = exercises.reduce((sum, ex) => sum + (ex.sets || 0), 0);
    // For active rest/cardio with no strength sets logged yet, use plan's own count; otherwise use daily goal
    const totalSets = (isRestLike && doneSets <= currentPlanSets && seenIds.size <= exercises.length)
      ? Math.max(1, currentPlanSets)
      : userGoalSets;

    return {
      totalSets,
      doneSets,
      burnedKcal: Math.round(burnedKcal),
      totalVolume: Math.round(totalVolume),
      completedSummary,
      missingExercises,
      workout: w,
      exercises
    };
  }

  function calcCompletion(day) {
    const t = getTargets(day);
    const n = calcNutrition(day);
    const ws = calcWorkoutStats(day);
    const pRatio = Math.min(1, n.protein / Math.max(1, t.protein));
    const cRatio = n.cal === 0 ? 0 : Math.min(1, n.cal / Math.max(1, t.cal));
    const wRatio = Math.min(1, (day.water || 0) / Math.max(1, t.water));
    const trRatio = ws.totalSets ? ws.doneSets / ws.totalSets : 1;
    const sRatio = Math.min(1, (Number(day.steps) || 0) / Math.max(1, t.steps));
    // Weight protein & training higher for "薄肌"
    return Math.round((pRatio * 0.35 + trRatio * 0.30 + cRatio * 0.15 + wRatio * 0.10 + sRatio * 0.10) * 100);
  }

  function calcStreak() {
    let streak = 0;
    let cursor = todayStr();
    // Allow streak to keep counting if today isn't checked in yet but yesterday was
    if (!store.days[cursor]?.checkedIn) {
      cursor = shiftDate(cursor, -1);
    }
    while (store.days[cursor]?.checkedIn) {
      streak++;
      cursor = shiftDate(cursor, -1);
    }
    return streak;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // Rendering
  function renderAll() {
    document.getElementById('datePicker').value = currentDate;
    document.getElementById('streakPill').textContent = `🔥 连续打卡 ${calcStreak()} 天`;
    renderToday();
    renderWorkout();
    renderDiet();
    renderSwaps();
    renderProgress();
  }

  function renderToday() {
    const day = getDay(currentDate);
    const t = getTargets(day);
    const n = calcNutrition(day);
    const ws = calcWorkoutStats(day);
    const pct = calcCompletion(day);

    document.getElementById('todayScheduleBadge').textContent = ws.workout.label;
    document.getElementById('todayDayLabel').textContent = `${weekdayName(currentDate)}${currentDate === todayStr() ? ' · 今天' : ''}`;
    document.getElementById('heroGreeting').textContent =
      pct >= 90 ? 'SHRED 状态拉满，稳稳出线条！' :
      pct >= 50 ? '推进得不错，补齐关键缺口即可' :
      '今天的 SHRED 节奏，从蛋白和负重开始';

    document.getElementById('heroSubtitle').textContent =
      `${ws.workout.label} · 热量目标 ${t.cal} kcal · 蛋白目标 ${t.protein} g${ws.burnedKcal > 0 ? ` · 训练已耗 ≈ ${ws.burnedKcal} kcal` : ''}`;

    // Apple Fitness+ Tri-Rings: Outer=Train, Middle=Protein, Inner=Water+Steps
    const trainRatio = Math.min(1, ws.totalSets ? ws.doneSets / ws.totalSets : 1);
    const protRatio = Math.min(1, n.protein / Math.max(1, t.protein));
    const waterR = Math.min(1, (day.water || 0) / Math.max(1, t.water));
    const stepsR = Math.min(1, (Number(day.steps) || 0) / Math.max(1, t.steps));
    const actRatio = day.steps !== '' ? (waterR * 0.5 + stepsR * 0.5) : waterR;

    const rTrain = document.getElementById('ringTrain');
    const rProt = document.getElementById('ringProtein');
    const rAct = document.getElementById('ringActivity');
    if (rTrain) rTrain.style.strokeDashoffset = (2 * Math.PI * 50) * (1 - trainRatio);
    if (rProt) rProt.style.strokeDashoffset = (2 * Math.PI * 38) * (1 - protRatio);
    if (rAct) rAct.style.strokeDashoffset = (2 * Math.PI * 26) * (1 - actRatio);
    const oldRing = document.getElementById('overallRing');
    if (oldRing) oldRing.style.strokeDashoffset = (2 * Math.PI * 42) * (1 - pct / 100);
    document.getElementById('overallPct').textContent = `${pct}%`;

    const checkinBtn = document.getElementById('dailyCheckinBtn');
    if (day.checkedIn) {
      checkinBtn.textContent = '✓ 今日已打卡（点击取消）';
      checkinBtn.classList.add('checked');
    } else {
      checkinBtn.textContent = '完成今日打卡';
      checkinBtn.classList.remove('checked');
    }

    // KPIs
    document.getElementById('kpiProteinVal').textContent = n.protein;
    document.getElementById('kpiProteinTarget').textContent = t.protein;
    document.getElementById('kpiProteinBar').style.width = `${Math.min(100, (n.protein / t.protein) * 100)}%`;
    const pSt = document.getElementById('kpiProteinStatus');
    const pLeft = Math.max(0, Math.round(t.protein - n.protein));
    if (n.protein >= t.protein * 0.92) { pSt.textContent = '✓ 达标'; pSt.className = 'kpi-status ok'; }
    else if (n.protein >= t.protein * 0.6) { pSt.textContent = `差 ${pLeft}g`; pSt.className = 'kpi-status warn'; }
    else { pSt.textContent = `差 ${pLeft}g`; pSt.className = 'kpi-status alert'; }

    document.getElementById('kpiCalVal').textContent = n.cal;
    document.getElementById('kpiCalTarget').textContent = t.cal;
    document.getElementById('kpiCalBar').style.width = `${Math.min(100, (n.cal / t.cal) * 100)}%`;
    const cSt = document.getElementById('kpiCalStatus');
    const cLeft = Math.round(t.cal - n.cal);
    if (n.cal === 0) { cSt.textContent = '未录入'; cSt.className = 'kpi-status'; }
    else if (n.cal < 1500) { cSt.textContent = `余 ${cLeft}`; cSt.className = 'kpi-status alert'; }
    else if (n.cal > t.cal + 250) { cSt.textContent = `超 ${Math.abs(cLeft)}`; cSt.className = 'kpi-status warn'; }
    else if (n.cal >= t.cal - 250) { cSt.textContent = '理想'; cSt.className = 'kpi-status ok'; }
    else { cSt.textContent = `余 ${cLeft}`; cSt.className = 'kpi-status warn'; }

    document.getElementById('kpiWaterVal').textContent = day.water || 0;
    document.getElementById('kpiWaterTarget').textContent = t.water;
    document.getElementById('kpiWaterBar').style.width = `${Math.min(100, ((day.water || 0) / t.water) * 100)}%`;

    document.getElementById('kpiWorkoutVal').textContent = ws.doneSets;
    document.getElementById('kpiWorkoutTarget').textContent = ws.totalSets;
    document.getElementById('kpiWorkoutBar').style.width = `${ws.totalSets ? (ws.doneSets / ws.totalSets) * 100 : 100}%`;
    const wSt = document.getElementById('kpiWorkoutStatus');
    if (ws.doneSets >= ws.totalSets && ws.totalSets > 0) { wSt.textContent = '已完成'; wSt.className = 'kpi-status ok'; }
    else if (ws.doneSets > 0) { wSt.textContent = '进行中'; wSt.className = 'kpi-status warn'; }
    else { wSt.textContent = '待开始'; wSt.className = 'kpi-status'; }

    // Metrics inputs
    document.getElementById('inputWeight').value = day.weight ?? '';
    document.getElementById('inputWaist').value = day.waist ?? '';
    document.getElementById('inputSteps').value = day.steps ?? '';
    document.getElementById('inputSleep').value = day.sleep ?? '';
    document.getElementById('inputNotes').value = day.notes ?? '';

    // Mini macro row + visual progress bars
    document.getElementById('miniCarbVal').textContent = n.carb;
    document.getElementById('miniCarbTarget').textContent = t.carb;
    document.getElementById('miniFatVal').textContent = n.fat;
    document.getElementById('miniFatTarget').textContent = t.fat;
    document.getElementById('miniAlcVal').textContent = `${n.alcohol} 份`;
    document.getElementById('miniAlcVal').style.color = n.alcohol > 0 ? '#fb7185' : 'var(--text)';
    const cbBar = document.getElementById('miniCarbBar');
    if (cbBar) cbBar.style.width = `${Math.min(100, (n.carb / Math.max(1, t.carb)) * 100)}%`;
    const ftBar = document.getElementById('miniFatBar');
    if (ftBar) ftBar.style.width = `${Math.min(100, (n.fat / Math.max(1, t.fat)) * 100)}%`;
    const alBar = document.getElementById('miniAlcBar');
    if (alBar) alBar.style.width = `${Math.min(100, (n.alcohol / 3) * 100)}%`;

    renderGaps(day, t, n, ws);
    renderWeekStrip();
  }

  function renderGaps(day, t, n, ws) {
    const gaps = [];

    // 1. Protein gap
    const pDiff = Math.round(t.protein - n.protein);
    if (pDiff > 12) {
      const scoops = (pDiff / 24).toFixed(1);
      const chicken = Math.round((pDiff / 62) * 200);
      gaps.push({
        type: pDiff > 60 ? 'alert' : 'warn',
        icon: '🥩',
        title: `蛋白质还差 ${pDiff} g`,
        detail: `点击查看快速补齐方案（还差约 ${scoops} 勺蛋白粉）`,
        items: [
          `乳清蛋白粉：约 ${scoops} 勺（最快 30 秒搞定）`,
          `熟鸡胸肉 / 瘦牛肉：约 ${chicken} g`,
          `或：无糖希腊酸奶 1 杯 + 水煮蛋 2 个（约 26 g 蛋白）`
        ],
        actionLabel: '去饮食打卡补蛋白 →',
        actionTab: 'diet'
      });
    } else {
      gaps.push({
        type: 'ok',
        icon: '✅',
        title: '蛋白质基本达标',
        detail: `今日已摄入 ${n.protein} g（目标 ${t.protein} g），稳稳保住你的负重引体肌肉量。`
      });
    }

    // 2. Calorie / Under-eating warning
    const cDiff = t.cal - n.cal;
    if (n.cal === 0) {
      gaps.push({
        type: 'info',
        icon: '🍽️',
        title: '还没录入今日饮食',
        detail: '点击展开或直接去「饮食打卡」一键添加今天的食物。',
        items: ['第一餐：Nutri-Brex / 酸奶 / 水煮蛋', '下午加餐：乳清蛋白粉 1 勺', '第二餐：瘦肉/鱼虾 + 主食 + 蔬菜'],
        actionLabel: '去饮食打卡 →',
        actionTab: 'diet'
      });
    } else if (n.cal < 1450) {
      gaps.push({
        type: 'alert',
        icon: '⚠️',
        title: `热量过低（距目标还差 ${cDiff} kcal）`,
        detail: '低于 1500 kcal 容易触发“节能保脂 + 掉肌肉”，点击看补齐建议。',
        items: ['优先把瘦肉和蛋白粉补够，不要饿瘦', `当前仅 ${n.cal} kcal，目标 ${t.cal} kcal`],
        actionLabel: '去饮食打卡加餐 →',
        actionTab: 'diet'
      });
    } else if (cDiff < -220) {
      gaps.push({
        type: 'warn',
        icon: '📊',
        title: `今日热量略超 ${Math.abs(cDiff)} kcal`,
        detail: '不用绝食补救！点击看轻松抵消方案。',
        items: ['今晚或明天多走 2,500–3,000 步即可抵消', '明天照常按正常高蛋白节奏执行'],
        actionLabel: '看吃撑补救方案 →',
        actionTab: 'swaps'
      });
    } else {
      gaps.push({
        type: 'ok',
        icon: '🎯',
        title: '热量区间非常理想',
        detail: `当前 ${n.cal} kcal（目标 ${t.cal} kcal），处于温柔掉脂不掉肌的黄金窗口。`
      });
    }

    // 3. Training gap (tracks cross-plan TOTAL sets toward daily goal!)
    if (ws.doneSets >= ws.totalSets && ws.totalSets > 0) {
      gaps.push({
        type: 'ok',
        icon: '💪',
        title: `今日训练目标已达成（${ws.doneSets} / ${ws.totalSets} 组）`,
        detail: `跨计划累计消耗 ≈ ${ws.burnedKcal} kcal${ws.totalVolume > 0 ? ` · 总容量 ${ws.totalVolume.toLocaleString()} kg` : ''}！记得补足水分和蛋白质。`,
        items: ws.completedSummary.map(c => `已完成：${c.name} × ${c.done} 组（${c.planLabel}）`),
        actionLabel: '查看训练明细 →',
        actionTab: 'workout'
      });
    } else {
      const remainSets = Math.max(0, ws.totalSets - ws.doneSets);
      const doneNote = ws.completedSummary.length > 0
        ? `已完成 ${ws.doneSets} 组（可从任意计划里挑动作补齐）`
        : `点击展开查看推荐动作，也可以在任意计划里混搭完成`;
      gaps.push({
        type: 'info',
        icon: '⚡',
        title: `今日训练总量还差 ${remainSets} 组`,
        detail: `${doneNote}`,
        items: [
          ...ws.completedSummary.map(c => `✓ 已练：${c.name} (${c.done}组)`),
          ...ws.missingExercises.slice(0, 4)
        ],
        actionLabel: '去训练打卡补齐 →',
        actionTab: 'workout'
      });
    }

    // 4. Water / Steps / Sleep / Alcohol
    const waterRemain = Math.max(0, t.water - (day.water || 0));
    if (waterRemain > t.water * 0.25) {
      gaps.push({
        type: 'warn',
        icon: '💧',
        title: `饮水还差 ${waterRemain} ml`,
        detail: `已喝 ${day.water || 0} / ${t.water} ml，点击去滑动水瓶记录`,
        items: [`还可以再喝约 ${Math.ceil(waterRemain / 250)} 杯（按每杯 250ml 计）`],
        actionLabel: '去水瓶打卡 →',
        actionTab: 'diet'
      });
    }

    if (n.alcohol > 0) {
      gaps.push({
        type: 'alert',
        icon: '🍺',
        title: `已记录 ${n.alcohol} 份酒精`,
        detail: '身体会优先代谢酒精、暂停燃脂。点击查看控损回收方案。',
        items: ['多喝 500 ml 水帮助代谢', '明天别绝食，正常高蛋白 + 多走 1 万步'],
        actionLabel: '看应酬控损方案 →',
        actionTab: 'swaps'
      });
    } else if (day.steps !== '' && Number(day.steps) < t.steps * 0.75) {
      const sDiff = Math.max(0, t.steps - Number(day.steps));
      gaps.push({
        type: 'warn',
        icon: '🚶',
        title: `步数还差 ${sDiff} 步`,
        detail: `饭后走 ${Math.max(10, Math.round(sDiff / 100))} 分钟即可轻松达标`,
        items: [`当前 ${day.steps} 步 / 目标 ${t.steps} 步`],
        actionLabel: '去填今日步数',
        actionFocus: 'inputSteps'
      });
    } else if (day.sleep !== '' && Number(day.sleep) < t.sleep) {
      gaps.push({
        type: 'warn',
        icon: '😴',
        title: `昨晚睡眠偏少（${day.sleep}h）`,
        detail: '40 岁恢复是核心，今晚尽量早睡 30–60 分钟。',
        items: [`目标 ${t.sleep} 小时，还差 ${(t.sleep - Number(day.sleep)).toFixed(1)} 小时`],
        actionLabel: '修改睡眠时长',
        actionFocus: 'inputSleep'
      });
    }

    const container = document.getElementById('gapList');
    container.innerHTML = gaps.map((g, i) => {
      const hasExpand = Boolean((g.items && g.items.length) || g.actionTab || g.actionFocus);
      return `
        <div class="gap-item ${g.type} ${hasExpand ? 'clickable' : ''}" data-gidx="${i}">
          <div class="gap-icon">${g.icon}</div>
          <div class="gap-body">
            <div class="gap-head-row">
              <div class="gap-title">${g.title}</div>
              ${hasExpand ? `<span class="gap-chevron">展开详情 ▾</span>` : ''}
            </div>
            <div class="gap-detail">${g.detail}</div>
            ${hasExpand ? `
              <div class="gap-expand" hidden>
                ${g.items ? `<ul class="gap-checklist">${g.items.map(it => `<li>${it}</li>`).join('')}</ul>` : ''}
                ${g.actionTab ? `<button type="button" class="gap-jump-btn" data-tab="${g.actionTab}">${g.actionLabel}</button>` : ''}
                ${g.actionFocus ? `<button type="button" class="gap-jump-btn" data-focus="${g.actionFocus}">${g.actionLabel}</button>` : ''}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.gap-item.clickable').forEach(card => {
      card.addEventListener('click', e => {
        const jumpBtn = e.target.closest('.gap-jump-btn');
        if (jumpBtn) {
          e.stopPropagation();
          if (jumpBtn.dataset.tab) {
            if (jumpBtn.dataset.tab === 'swaps' && card.textContent.includes('酒精')) activeScenario = 'drinking';
            if (jumpBtn.dataset.tab === 'swaps' && card.textContent.includes('略超')) activeScenario = 'overate';
            switchTab(jumpBtn.dataset.tab);
            if (jumpBtn.dataset.tab === 'swaps') renderSwaps();
          } else if (jumpBtn.dataset.focus) {
            const el = document.getElementById(jumpBtn.dataset.focus);
            if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus(); }
          }
          return;
        }
        const exp = card.querySelector('.gap-expand');
        const chev = card.querySelector('.gap-chevron');
        if (!exp) return;
        exp.hidden = !exp.hidden;
        if (chev) chev.textContent = exp.hidden ? '展开详情 ▾' : '收起 ▴';
      });
    });
  }

  function renderWeekStrip() {
    const strip = document.getElementById('weekStrip');
    const items = [];
    for (let i = -6; i <= 0; i++) {
      const ds = shiftDate(currentDate, i);
      const d = store.days[ds];
      const pct = d ? calcCompletion(d) : 0;
      const dotCls = d?.checkedIn ? 'done' : (pct >= 30 ? 'partial' : '');
      const dayNum = ds.split('-')[2];
      const shortW = weekdayName(ds).replace('星期', '周');
      items.push(`
        <div class="week-day ${ds === currentDate ? 'selected' : ''}" data-date="${ds}">
          <div class="wd-name">${shortW}</div>
          <div class="wd-num">${dayNum}</div>
          <div class="wd-dot ${dotCls}"></div>
        </div>
      `);
    }
    strip.innerHTML = items.join('');
    strip.querySelectorAll('.week-day').forEach(el => {
      el.addEventListener('click', () => {
        currentDate = el.dataset.date;
        renderAll();
      });
    });
  }

  function renderWorkout() {
    const day = getDay(currentDate);
    const mode = day.workoutMode === 'gym' ? 'gym' : 'bodyweight';
    const modeKeys = WORKOUT_MODES[mode];
    if (!modeKeys.includes(day.workoutType)) {
      day.workoutType = modeKeys[0];
    }
    const w = WORKOUTS[day.workoutType] || WORKOUTS.rest;
    const exercises = getDayExercises(day);

    document.getElementById('workoutTitle').textContent = w.title;
    document.getElementById('workoutDesc').textContent = w.desc;
    const wsBurn = calcWorkoutStats(day);
    const burnPill = document.getElementById('workoutBurnPill');
    if (burnPill) {
      burnPill.textContent = wsBurn.totalVolume > 0
        ? `🔥 ${wsBurn.doneSets}/${wsBurn.totalSets}组 · ≈${wsBurn.burnedKcal} kcal · ${wsBurn.totalVolume.toLocaleString()} kg`
        : `🔥 ${wsBurn.doneSets}/${wsBurn.totalSets}组 · ≈${wsBurn.burnedKcal} kcal`;
    }

    const cpBox = document.getElementById('crossPlanSummary');
    if (cpBox) {
      if (wsBurn.completedSummary.length > 0) {
        cpBox.hidden = false;
        const pct = Math.min(100, Math.round((wsBurn.doneSets / Math.max(1, wsBurn.totalSets)) * 100));
        cpBox.innerHTML = `
          <div><strong>今日跨计划累计：${wsBurn.doneSets} / ${wsBurn.totalSets} 组 (${pct}%)</strong> · 切换任何训练计划都会自动累加</div>
          <div class="cross-plan-chips">
            ${wsBurn.completedSummary.map(c => `<span class="cp-chip">✓ ${c.name} ${c.done}组</span>`).join('')}
          </div>
        `;
      } else {
        cpBox.hidden = true;
        cpBox.innerHTML = '';
      }
    }

    document.querySelectorAll('.mode-switch .mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    const pillBox = document.getElementById('workoutTypePills');
    pillBox.innerHTML = modeKeys.map(type => `
      <button type="button" class="pill-btn ${type === day.workoutType ? 'active' : ''}" data-type="${type}">
        ${WORKOUTS[type].label}
      </button>
    `).join('');
    pillBox.querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = getDay(currentDate);
        d.workoutType = btn.dataset.type;
        saveStore();
        renderAll();
        showToast(`今日已切换为：${WORKOUTS[btn.dataset.type].label}`);
      });
    });

    const list = document.getElementById('exerciseList');
    list.innerHTML = exercises.map(ex => {
      const sets = ensureExerciseSets(day, ex);
      const doneCount = sets.filter(s => s.done).length;
      const isCustom = ex.isCustom;
      return `
        <div class="exercise-card">
          <div class="ex-head">
            <div>
              <div class="ex-name">${ex.name}</div>
              <div class="ex-meta">目标：${ex.target}</div>
              <div class="ex-cue">要点：${ex.cue}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
              <button type="button" class="ex-demo-btn" data-exid="${ex.id}">▶ 示范</button>
              <span class="badge ${doneCount === sets.length ? 'green' : 'subtle'}">${doneCount} / ${sets.length} 组</span>
              ${isCustom ? `<button type="button" class="food-del ex-del" data-exid="${ex.id}" title="移除动作">×</button>` : ''}
            </div>
          </div>
          <div class="sets-grid">
            ${sets.map((s, idx) => {
              const curW = String(s.weight ?? '自重');
              const curR = String(s.reps ?? '10');
              const wLabel = /^[+-]?\d+(\.\d+)?$/.test(curW) ? `${curW} kg` : curW;
              const rLabel = /^\d+$/.test(curR) ? `${curR} 次` : curR;
              return `
                <div class="set-row ${s.done ? 'done' : ''}">
                  <input type="checkbox" class="set-check" data-ex="${ex.id}" data-idx="${idx}" ${s.done ? 'checked' : ''} />
                  <span class="set-label">第 ${idx + 1} 组</span>
                  <div class="set-field">
                    <button type="button" class="set-pill-btn" data-ex="${ex.id}" data-idx="${idx}" data-field="weight" aria-label="选择负重">
                      <span>${wLabel}</span><span class="set-pill-caret">▾</span>
                    </button>
                  </div>
                  <span class="set-times">×</span>
                  <div class="set-field">
                    <button type="button" class="set-pill-btn" data-ex="${ex.id}" data-idx="${idx}" data-field="reps" aria-label="选择次数或时长">
                      <span>${rLabel}</span><span class="set-pill-caret">▾</span>
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.set-check').forEach(chk => {
      chk.addEventListener('change', () => {
        const d = getDay(currentDate);
        d.sets[chk.dataset.ex][Number(chk.dataset.idx)].done = chk.checked;
        saveStore();
        renderAll();
        if (chk.checked) showToast('已完成 1 组！可点击计时器休息');
      });
    });

    list.querySelectorAll('.set-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openSetPicker(btn.dataset.ex, Number(btn.dataset.idx), btn.dataset.field);
      });
    });

    list.querySelectorAll('.ex-del').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = getDay(currentDate);
        d.customExercises = (d.customExercises || []).filter(c => c.id !== btn.dataset.exid);
        delete d.sets[btn.dataset.exid];
        saveStore();
        renderAll();
      });
    });

    list.querySelectorAll('.ex-demo-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ex = exercises.find(item => item.id === btn.dataset.exid);
        if (ex) openExerciseDemo(ex);
      });
    });
  }

  function inferDemoKind(ex) {
    const s = `${ex.id || ''} ${ex.name || ''}`;
    if (/pullup|引体|pulldown|高位下拉/.test(s)) return 'pull';
    if (/dead_hang|悬垂静挂/.test(s)) return 'hang';
    if (/hanging_leg|hang_leg|举腿|crunch|卷腹|ab_wheel|健腹轮/.test(s)) return 'core';
    if (/plank|平板|hollow|死虫|l-sit|静撑/.test(s)) return 'plank';
    if (/pike|派克|ohp|推举/.test(s)) return 'pike';
    if (/pushup|俯卧撑|bench|卧推|press|夹胸|fly|dip|臂屈伸/.test(s)) return 'push';
    if (/bulgarian|分腿蹲|lunge|箭步|弓步/.test(s)) return 'lunge';
    if (/wall_sit|靠墙静蹲|squat|深蹲|leg_press|倒蹬/.test(s)) return 'squat';
    if (/swing|摆荡|rdl|硬拉|glute_bridge|臀桥|leg_curl|腿弯举/.test(s)) return 'hinge';
    if (/row|划船|farmers|农夫行走/.test(s)) return 'row';
    if (/raise|侧平举|face_pull|面拉|curl|弯举|triceps|下压|calf|提踵/.test(s)) return 'raise';
    if (/walk|散步|cardio|快走|慢跑|骑行|bear_crawl|熊爬/.test(s)) return 'walk';
    return 'plank';
  }

  const ANATOMY_DEMO_IMAGES = {
    pull: { src: 'demos/pull.jpg', muscle: '背阔肌 / 大圆肌 / 后束 / 二头', left: '① 悬垂起始', right: '② 拉起顶峰' },
    push: { src: 'demos/push.jpg', muscle: '胸大肌 / 三角肌前束 / 三头', left: '① 高位支撑', right: '② 胸贴地面' },
    lunge: { src: 'demos/lunge.jpg', muscle: '前腿股四头肌 / 臀大肌', left: '① 后脚垫高', right: '② 下沉分腿' }
  };

  function buildDemoSvg(kind) {
    if (ANATOMY_DEMO_IMAGES[kind]) {
      const info = ANATOMY_DEMO_IMAGES[kind];
      return `
        <div class="anatomy-labels"><span>${info.left}</span><span>${info.right}</span></div>
        <img src="${info.src}" class="anatomy-demo-img" alt="肌肉解剖动作分解图" />
        <div class="cartoon-legend">
          <span><span style="color:#f87171;font-weight:600;">● 珊瑚红高亮</span>：${info.muscle}</span>
          <span>蓝箭头：发力方向</span>
        </div>
      `;
    }
    // High-craft two-panel athletic cartoon illustration: Left = ① 起始, Right = ② 发力顶峰
    const muscleLabel = {
      pull: '背阔肌 / 二头',
      hang: '肩袖 / 脊柱减压',
      push: '胸大肌 / 三头',
      pike: '三角肌前中束',
      squat: '股四头肌 / 臀部',
      lunge: '臀腿单侧稳定',
      hinge: '臀大肌 / 腘绳肌',
      row: '中上背 / 菱形肌',
      raise: '三角肌 / 手臂',
      core: '腹直肌 / 下腹',
      plank: '核心 / 腹横肌',
      walk: '心肺 / 下肢肌群'
    }[kind] || '核心肌群';

    const skin = '#f1c27d';
    const hair = '#1e293b';
    const shirt = '#334155';
    const shorts = '#0f172a';
    const hi = '#22c55e';
    const hiSoft = 'rgba(34,197,94,0.28)';
    const equip = '#64748b';
    const arrow = '#38bdf8';

    const panelFrame = (x, label) => `
      <rect x="${x}" y="6" width="166" height="164" rx="14" fill="#161f2e" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      <rect x="${x + 10}" y="14" width="52" height="18" rx="9" fill="rgba(56,189,248,0.16)"/>
      <text x="${x + 36}" y="27" text-anchor="middle" fill="#7dd3fc" font-size="10" font-weight="700">${label}</text>
    `;

    const midArrow = `
      <circle cx="180" cy="88" r="11" fill="#0f172a" stroke="${hi}" stroke-width="1.5"/>
      <path d="M175 88h9M181 84l4 4-4 4" stroke="${hi}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `;

    const face = (cx, cy, r = 9.5) => `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}"/>
      <path d="M${cx - r} ${cy - 2}a${r} ${r} 0 0 1 ${r * 2} 0c-3-3-7-4-10-4s-7 1-10 4z" fill="${hair}"/>
      <circle cx="${cx + 3}" cy="${cy + 1}" r="1.1" fill="#0f172a"/>
    `;

    const panels = {
      pull: `
        ${panelFrame(4, '① 起始')}
        <line x1="28" y1="42" x2="146" y2="42" stroke="${equip}" stroke-width="5" stroke-linecap="round"/>
        <path d="M58 44 L76 82 M116 44 L98 82" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
        <circle cx="58" cy="43" r="4.5" fill="${skin}"/><circle cx="116" cy="43" r="4.5" fill="${skin}"/>
        ${face(87, 68, 9)}
        <rect x="74" y="79" width="26" height="36" rx="8" fill="${shirt}"/>
        <rect x="73" y="84" width="6" height="22" rx="3" fill="${hi}" opacity="0.5"/>
        <rect x="95" y="84" width="6" height="22" rx="3" fill="${hi}" opacity="0.5"/>
        <rect x="75" y="112" width="24" height="16" rx="5" fill="${shorts}"/>
        <path d="M81 128 L79 156 M93 128 L95 156" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M138 110 L138 66 M133 73 L138 66 L143 73" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

        ${panelFrame(190, '② 顶峰')}
        <line x1="214" y1="42" x2="332" y2="42" stroke="${equip}" stroke-width="5" stroke-linecap="round"/>
        <path d="M244 44 L238 66 L260 60 M302 44 L308 66 L286 60" stroke="${skin}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle cx="244" cy="43" r="4.5" fill="${skin}"/><circle cx="302" cy="43" r="4.5" fill="${skin}"/>
        ${face(273, 35, 9)}
        <rect x="259" y="48" width="28" height="38" rx="9" fill="${shirt}"/>
        <rect x="257" y="54" width="8" height="26" rx="4" fill="${hi}"/>
        <rect x="281" y="54" width="8" height="26" rx="4" fill="${hi}"/>
        <rect x="261" y="83" width="24" height="16" rx="5" fill="${shorts}"/>
        <path d="M267 99 L265 130 M279 99 L281 130" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <text x="273" y="156" text-anchor="middle" fill="${hi}" font-size="10" font-weight="600">下巴过杠 · 背肌夹紧</text>
      `,
      hang: `
        ${panelFrame(4, '① 放松')}
        <line x1="28" y1="42" x2="146" y2="42" stroke="${equip}" stroke-width="5" stroke-linecap="round"/>
        <path d="M62 44 L76 76 M112 44 L98 76" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
        ${face(87, 74, 9)}
        <rect x="74" y="84" width="26" height="34" rx="8" fill="${shirt}"/>
        <rect x="75" y="115" width="24" height="15" rx="5" fill="${shorts}"/>
        <path d="M81 130 L80 156 M93 130 L94 156" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <text x="87" y="166" text-anchor="middle" fill="#94a3b8" font-size="9.5">肩部自然拉长</text>

        ${panelFrame(190, '② 沉肩')}
        <line x1="214" y1="42" x2="332" y2="42" stroke="${equip}" stroke-width="5" stroke-linecap="round"/>
        <path d="M248 44 L260 66 M298 44 L286 66" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
        ${face(273, 56, 9)}
        <rect x="260" y="66" width="26" height="36" rx="8" fill="${shirt}"/>
        <ellipse cx="261" cy="74" rx="5" ry="9" fill="${hi}"/>
        <ellipse cx="285" cy="74" rx="5" ry="9" fill="${hi}"/>
        <rect x="261" y="99" width="24" height="15" rx="5" fill="${shorts}"/>
        <path d="M267 114 L266 142 M279 114 L280 142" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M316 62 L316 86 M311 80 L316 86 L321 80" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text x="273" y="160" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">下沉锁肩 · 保持呼吸</text>
      `,
      push: `
        ${panelFrame(4, '① 支撑')}
        <line x1="20" y1="142" x2="154" y2="142" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <path d="M56 106 L54 140" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
        <line x1="48" y1="98" x2="132" y2="134" stroke="${shirt}" stroke-width="17" stroke-linecap="round"/>
        <line x1="100" y1="120" x2="136" y2="136" stroke="${shorts}" stroke-width="14" stroke-linecap="round"/>
        <path d="M132 135 L146 138" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
        ${face(38, 86, 9)}
        <path d="M84 68 L84 96 M79 90 L84 96 L89 90" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

        ${panelFrame(190, '② 贴地')}
        <line x1="206" y1="142" x2="340" y2="142" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <path d="M242 126 L232 130 L244 140" stroke="${skin}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <line x1="234" y1="124" x2="318" y2="136" stroke="${shirt}" stroke-width="17" stroke-linecap="round"/>
        <ellipse cx="246" cy="126" rx="12" ry="6" fill="${hi}"/>
        <line x1="286" y1="131" x2="322" y2="137" stroke="${shorts}" stroke-width="14" stroke-linecap="round"/>
        ${face(222, 118, 9)}
        <path d="M268 106 L268 78 M263 84 L268 78 L273 84" stroke="${hi}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text x="273" y="160" text-anchor="middle" fill="${hi}" font-size="10" font-weight="600">核心绷直 · 胸肌发力推起</text>
      `,
      pike: `
        ${panelFrame(4, '① 倒 V')}
        <line x1="20" y1="146" x2="154" y2="146" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <path d="M46 144 L54 102 L96 64 L134 144" stroke="${shirt}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M96 64 L134 144" stroke="${shorts}" stroke-width="13" stroke-linecap="round"/>
        <path d="M54 102 L44 144" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
        ${face(44, 114, 8.5)}
        <circle cx="56" cy="100" r="7" fill="${hi}"/>

        ${panelFrame(190, '② 落头')}
        <line x1="206" y1="146" x2="340" y2="146" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <path d="M236 122 L282 70 L322 144" stroke="${shirt}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M282 70 L322 144" stroke="${shorts}" stroke-width="13" stroke-linecap="round"/>
        <path d="M238 122 L222 134 L238 144" stroke="${skin}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        ${face(228, 134, 8.5)}
        <circle cx="242" cy="118" r="8" fill="${hi}"/>
        <path d="M266 64 L250 86" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round"/>
        <text x="273" y="162" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">肩前中束发力撑宽</text>
      `,
      squat: `
        ${panelFrame(4, '① 站姿')}
        <line x1="24" y1="148" x2="150" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        ${face(86, 48, 9.5)}
        <rect x="74" y="60" width="24" height="36" rx="8" fill="${shirt}"/>
        <rect x="74" y="92" width="24" height="22" rx="6" fill="${shorts}"/>
        <path d="M80 112 L78 145 M92 112 L94 145" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
        <path d="M98 70 L122 80" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
        <path d="M132 76 L132 108 M127 102 L132 108 L137 102" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

        ${panelFrame(190, '② 蹲底')}
        <line x1="210" y1="148" x2="336" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        ${face(268, 72, 9.5)}
        <path d="M262 84 L248 114" stroke="${shirt}" stroke-width="22" stroke-linecap="round"/>
        <path d="M248 114 L290 114" stroke="${shorts}" stroke-width="18" stroke-linecap="round"/>
        <rect x="252" y="106" width="38" height="12" rx="6" fill="${hi}"/>
        <path d="M290 114 L286 146" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
        <path d="M262 86 L306 90" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
        <text x="273" y="162" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">大腿平行地面 · 挺胸坐臀</text>
      `,
      lunge: `
        ${panelFrame(4, '① 前后站')}
        <line x1="20" y1="148" x2="154" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <rect x="116" y="120" width="28" height="28" rx="4" fill="#2a3547" stroke="${equip}"/>
        ${face(78, 48, 9.5)}
        <rect x="66" y="60" width="24" height="36" rx="8" fill="${shirt}"/>
        <path d="M74 96 L64 145 M84 96 L124 120" stroke="${skin}" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M40 78 L40 110 M35 104 L40 110 L45 104" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

        ${panelFrame(190, '② 下沉')}
        <line x1="206" y1="148" x2="340" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <rect x="302" y="120" width="28" height="28" rx="4" fill="#2a3547" stroke="${equip}"/>
        ${face(262, 66, 9.5)}
        <path d="M260 78 L254 112" stroke="${shirt}" stroke-width="22" stroke-linecap="round"/>
        <path d="M254 112 L226 116 L228 145" stroke="${hi}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M254 112 L286 132 L310 120" stroke="${skin}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text x="273" y="162" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">前腿垂直蹬起 · 膝不内扣</text>
      `,
      hinge: `
        ${panelFrame(4, '① 屈髋')}
        <line x1="20" y1="148" x2="154" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <path d="M74 102 L80 146" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
        <path d="M74 102 L114 78" stroke="${shirt}" stroke-width="20" stroke-linecap="round"/>
        <rect x="68" y="96" width="16" height="26" rx="6" fill="${hi}" opacity="0.9"/>
        <path d="M110 82 L114 116" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="114" cy="122" r="7" fill="${equip}"/>
        ${face(124, 68, 9)}
        <path d="M52 100 L34 100 M40 95 L34 100 L40 105" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

        ${panelFrame(190, '② 夹臀')}
        <line x1="206" y1="148" x2="340" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        ${face(273, 48, 9.5)}
        <rect x="261" y="60" width="24" height="36" rx="8" fill="${shirt}"/>
        <rect x="259" y="90" width="28" height="20" rx="6" fill="${hi}"/>
        <path d="M268 108 L266 146 M280 108 L282 146" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
        <path d="M285 72 L308 92" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="313" cy="95" r="7" fill="${hi}"/>
        <text x="273" y="162" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">背打直 · 臀部爆发锁顶</text>
      `,
      row: `
        ${panelFrame(4, '① 前伸')}
        <line x1="20" y1="148" x2="154" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        ${face(64, 58, 9.5)}
        <rect x="52" y="70" width="24" height="38" rx="8" fill="${shirt}"/>
        <path d="M64 108 L114 140" stroke="${shorts}" stroke-width="14" stroke-linecap="round"/>
        <path d="M74 82 L126 88" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
        <line x1="128" y1="88" x2="150" y2="88" stroke="${equip}" stroke-width="4"/>
        <path d="M122 68 L94 68 M100 63 L94 68 L100 73" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

        ${panelFrame(190, '② 夹背')}
        <line x1="206" y1="148" x2="340" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        ${face(252, 58, 9.5)}
        <rect x="240" y="70" width="26" height="38" rx="8" fill="${shirt}"/>
        <rect x="236" y="76" width="10" height="24" rx="5" fill="${hi}"/>
        <path d="M252 108 L300 140" stroke="${shorts}" stroke-width="14" stroke-linecap="round"/>
        <path d="M262 82 L238 92 L276 92" stroke="${skin}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <line x1="278" y1="92" x2="334" y2="92" stroke="${equip}" stroke-width="4"/>
        <text x="273" y="162" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">手肘贴身 · 挤压肩胛 1 秒</text>
      `,
      raise: `
        ${panelFrame(4, '① 自然垂')}
        ${face(87, 50, 9.5)}
        <rect x="73" y="62" width="28" height="42" rx="9" fill="${shirt}"/>
        <rect x="74" y="102" width="26" height="22" rx="6" fill="${shorts}"/>
        <path d="M80 124 L78 152 M94 124 L96 152" stroke="${skin}" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M70 72 L60 112 M104 72 L114 112" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="58" cy="116" r="5" fill="${equip}"/><circle cx="116" cy="116" r="5" fill="${equip}"/>

        ${panelFrame(190, '② 平举')}
        ${face(273, 50, 9.5)}
        <rect x="259" y="62" width="28" height="42" rx="9" fill="${shirt}"/>
        <circle cx="256" cy="68" r="8" fill="${hi}"/><circle cx="290" cy="68" r="8" fill="${hi}"/>
        <rect x="260" y="102" width="26" height="22" rx="6" fill="${shorts}"/>
        <path d="M266 124 L264 152 M280 124 L282 152" stroke="${skin}" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M254 68 L216 74 M292 68 L330 74" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="212" cy="75" r="5.5" fill="${hi}"/><circle cx="334" cy="75" r="5.5" fill="${hi}"/>
        <text x="273" y="164" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">沉肩不借力 · 顶峰停 1 秒</text>
      `,
      core: `
        ${panelFrame(4, '① 悬垂')}
        <line x1="34" y1="38" x2="140" y2="38" stroke="${equip}" stroke-width="5" stroke-linecap="round"/>
        <path d="M64 40 L76 68 M110 40 L98 68" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        ${face(87, 60, 8.5)}
        <rect x="76" y="70" width="22" height="34" rx="7" fill="${shirt}"/>
        <path d="M84 104 L84 148 M92 104 L92 148" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M114 140 C128 122 128 106 116 94" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" fill="none"/>

        ${panelFrame(190, '② 卷腿')}
        <line x1="220" y1="38" x2="326" y2="38" stroke="${equip}" stroke-width="5" stroke-linecap="round"/>
        <path d="M250 40 L262 68 M296 40 L284 68" stroke="${skin}" stroke-width="7.5" stroke-linecap="round"/>
        ${face(273, 60, 8.5)}
        <rect x="262" y="70" width="22" height="34" rx="7" fill="${shirt}"/>
        <rect x="264" y="78" width="18" height="20" rx="5" fill="${hi}"/>
        <path d="M274 102 L320 96" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
        <text x="273" y="156" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">卷骨盆向上 · 慢放不荡</text>
      `,
      plank: `
        ${panelFrame(4, '① 对位')}
        <line x1="20" y1="138" x2="154" y2="138" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <path d="M52 108 L46 135 L66 135" stroke="${skin}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <line x1="50" y1="104" x2="136" y2="132" stroke="${shirt}" stroke-width="16" stroke-linecap="round"/>
        <rect x="74" y="108" width="28" height="12" rx="6" fill="${hi}" opacity="0.65"/>
        ${face(34, 96, 8.5)}
        <text x="87" y="160" text-anchor="middle" fill="#94a3b8" font-size="9.5">肘尖在肩正下方</text>

        ${panelFrame(190, '② 强力保持')}
        <line x1="206" y1="138" x2="340" y2="138" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        <path d="M238 108 L232 135 L252 135" stroke="${skin}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <line x1="236" y1="104" x2="322" y2="132" stroke="${shirt}" stroke-width="16" stroke-linecap="round"/>
        <rect x="258" y="107" width="34" height="13" rx="6" fill="${hi}"/>
        ${face(220, 96, 8.5)}
        <path d="M238 150 L316 150" stroke="${hi}" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="273" y="162" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">夹臀收腹 · 全程一条直线</text>
      `,
      walk: `
        ${panelFrame(4, '① 迈步')}
        <line x1="20" y1="148" x2="154" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        ${face(84, 48, 9.5)}
        <rect x="73" y="60" width="22" height="36" rx="8" fill="${shirt}"/>
        <path d="M84 96 L60 144 M84 96 L108 144" stroke="${skin}" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M84 72 L106 94 M84 72 L62 92" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>

        ${panelFrame(190, '② 推进')}
        <line x1="206" y1="148" x2="340" y2="148" stroke="${equip}" stroke-width="4" stroke-linecap="round"/>
        ${face(272, 48, 9.5)}
        <rect x="261" y="60" width="22" height="36" rx="8" fill="${shirt}"/>
        <path d="M272 96 L296 144 M272 96 L248 144" stroke="${hi}" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M272 72 L248 94 M272 72 L294 92" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
        <path d="M220 56 L244 56 M238 51 L244 56 L238 61" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text x="273" y="162" text-anchor="middle" fill="${hi}" font-size="9.5" font-weight="600">轻松呼吸 · 保持心率 120+</text>
      `
    };

    const body = panels[kind] || panels.plank;
    return `
      <svg viewBox="0 0 360 176" aria-label="双帧卡通动作示范">${body}${midArrow}</svg>
      <div class="cartoon-legend">
        <span><span class="lg-muscle">● 绿色高亮</span>：主发力部位</span>
        <span>蓝箭头：运动方向</span>
      </div>
    `;
  }

  function buildDemoSteps(ex, kind) {
    const tips = {
      pull: ['起始姿势：双手略宽于肩握杠，先主动沉肩激活背部。', '发力轨迹：想象手肘往腰两侧下方拉，胸口靠近杠面。', '呼吸与避坑：上拉呼气、慢放 2–3 秒吸气，不耸肩不甩腰。'],
      hang: ['起始姿势：双手握稳单杠，双脚离地自然垂落。', '发力轨迹：肩胛骨下沉收紧与放松交替，全程拉长脊柱。', '呼吸与避坑：保持均匀深呼吸，不要憋气或晃动。'],
      push: ['起始姿势：核心夹紧呈一条直线，双手略宽于肩。', '发力轨迹：肘部呈约 45° 斜向后下方放，贴近地面后推起。', '呼吸与避坑：下放吸气 2 秒、推起呼气，严禁塌腰撅屁股。'],
      pike: ['起始姿势：臀部高抬成倒 V 字，头顶正对双手前方地面。', '发力轨迹：屈肘斜向前下方落头，推回时用三角肌发力。', '呼吸与避坑：腰背保持挺直，动作幅度宁稳勿快。'],
      squat: ['起始姿势：双脚略宽于肩、脚尖微外展，胸口挺直。', '发力轨迹：臀部向后下方坐，膝盖顺着脚尖方向外展。', '呼吸与避坑：下蹲吸气、站起呼气，脚跟全程踩实地面。'],
      lunge: ['起始姿势：前脚踩稳，躯干保持微微前倾并收紧核心。', '发力轨迹：垂直下沉至前侧大腿接近平行地面后蹬起。', '呼吸与避坑：膝盖不要内扣，慢下快起控制平衡。'],
      hinge: ['起始姿势：双脚与肩同宽，微屈膝锁住腰背平直。', '发力轨迹：臀部用力向后推（屈髋），再靠夹臀爆发站直。', '呼吸与避坑：全程用臀腿后侧发力，绝不弯腰弓背硬拉。'],
      core: ['起始姿势：双手握稳支撑，肩部下沉控制身体不荡。', '发力轨迹：卷动骨盆向上抬起，感受下腹用力收缩。', '呼吸与避坑：向上呼气、慢放吸气，不要靠惯性甩腿。'],
      plank: ['起始姿势：肘尖在肩膀正下方，从头到脚踝连成直线。', '发力轨迹：静态用力夹臀收腹，想象手肘向脚尖方向暗拉。', '呼吸与避坑：保持短促均匀呼吸，腰一酸塌马上停组。'],
      raise: ['起始姿势：挺胸沉肩站稳，大臂轻贴身体或微屈肘。', '发力轨迹：专注目标小肌群发力抬/拉至顶峰停顿 1 秒。', '呼吸与避坑：宁轻勿甩，下放阶段控制 2 秒最出线条。'],
      row: ['起始姿势：脊柱中立挺胸，双肩保持下沉不耸起。', '发力轨迹：手肘贴身向后拉，顶峰用力夹紧两侧肩胛骨。', '呼吸与避坑：拉回呼气、前伸吸气，不要用后仰惯性借力。'],
      walk: ['起始姿势：抬头目视前方，肩部放松自然摆臂。', '发力轨迹：步幅均匀平稳，维持可轻松说话的心率区间。', '呼吸与避坑：全程鼻子/深呼吸节奏稳定，结束后拉伸。']
    };
    const [s1, s2, s3] = tips[kind] || tips.plank;
    return `
      <div class="demo-step"><strong>① 起始</strong>${s1.replace(/^起始姿势：/, '')}</div>
      <div class="demo-step"><strong>② 轨迹</strong>${ex.cue || s2.replace(/^发力轨迹：/, '')}</div>
      <div class="demo-step"><strong>③ 呼吸/避坑</strong>${s3.replace(/^呼吸与避坑：/, '')}</div>
    `;
  }

  let activeDemoExId = null;
  let activeDemoKeyword = '';

  function openSetPicker(exId, idx, field) {
    const d = getDay(currentDate);
    const setObj = d.sets[exId]?.[idx];
    if (!setObj) return;
    const isWeight = field === 'weight';
    const cur = String(setObj[field] ?? (isWeight ? '自重' : '10'));
    const opts = isWeight
      ? ['自重', '+2.5', '+5', '+7.5', '+10', '+12.5', '+15', '+17.5', '+20', '+25', '5', '7.5', '10', '12', '14', '16', '18', '20', '25', '30', '35', '40', '45', '50', '60', '70', '80', '90', '100', '轻松', '日常']
      : ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '18', '20', '25', '30', '20s', '30s', '35s', '40s', '45s', '50s', '60s', '10分', '20分', '30分', '45分', '7.5h', '8000', '10000'];
    if (!opts.includes(cur)) opts.unshift(cur);

    document.getElementById('setPickerTitle').textContent = isWeight
      ? `第 ${idx + 1} 组 · 选择负重 (kg)`
      : `第 ${idx + 1} 组 · 选择次数 / 时长`;

    const grid = document.getElementById('setPickerGrid');
    grid.innerHTML = opts.map(v => {
      const lbl = isWeight
        ? (/^[+-]?\d+(\.\d+)?$/.test(v) ? `${v} kg` : v)
        : (/^\d+$/.test(v) ? `${v} 次` : v);
      return `<button type="button" class="picker-chip ${v === cur ? 'active' : ''}" data-val="${v}">${lbl}</button>`;
    }).join('');

    grid.querySelectorAll('.picker-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        setObj[field] = chip.dataset.val;
        saveStore();
        document.getElementById('setPickerModal').hidden = true;
        renderAll();
      });
    });

    document.getElementById('setPickerModal').hidden = false;
  }

  function openExerciseDemo(ex) {
    activeDemoExId = ex.id;
    const kind = inferDemoKind(ex);
    document.getElementById('demoModalTitle').textContent = `${ex.name} · 动作示范`;
    document.getElementById('demoCartoonStage').innerHTML = buildDemoSvg(kind);
    document.getElementById('demoSteps').innerHTML = buildDemoSteps(ex, kind);

    const cleanName = ex.name.replace(/（.*?）|\(.*?\)/g, '').replace(/\s*\/\s*.*/, '').trim();
    activeDemoKeyword = `${cleanName} 正确动作 教学`;
    const q = encodeURIComponent(activeDemoKeyword);
    document.getElementById('demoVideoBili').href = `https://search.bilibili.com/all?keyword=${q}`;

    if (!store.demoLinks) store.demoLinks = {};
    const saved = store.demoLinks[ex.id] || '';
    document.getElementById('demoCustomUrlInput').value = saved;
    const wrap = document.getElementById('demoCustomLinkWrap');
    if (saved) {
      wrap.hidden = false;
      document.getElementById('demoCustomOpenBtn').href = saved;
    } else {
      wrap.hidden = true;
    }
    document.getElementById('demoModal').hidden = false;
  }

  function renderDiet() {
    const day = getDay(currentDate);
    const n = calcNutrition(day);
    const t = getTargets(day);

    document.getElementById('dietSumProtein').textContent = `蛋白 ${n.protein} / ${t.protein}g`;
    document.getElementById('dietSumCal').textContent = `热量 ${n.cal} / ${t.cal} kcal`;
    document.getElementById('dietSumCarb').textContent = `碳水 ${n.carb}g`;
    document.getElementById('dietSumFat').textContent = `脂肪 ${n.fat}g`;
    document.getElementById('waterTargetText').textContent = t.water;
    const drank = day.water || 0;
    const remain = Math.max(0, t.water - drank);
    const remainPct = Math.max(0, Math.min(100, (remain / Math.max(1, t.water)) * 100));
    document.getElementById('waterCurrentText').textContent = `${drank} ml`;
    const wrEl = document.getElementById('waterRemainText');
    if (wrEl) {
      wrEl.textContent = remain === 0 ? '已喝完!' : remain;
      wrEl.parentElement.classList.toggle('done', remain === 0);
    }
    const blEl = document.getElementById('bottleLiquid');
    if (blEl) {
      blEl.style.height = `${remainPct}%`;
      blEl.classList.toggle('done', remain === 0);
    }
    const brLbl = document.getElementById('bottleRemainLabel');
    if (brLbl) brLbl.textContent = remain === 0 ? '✓ 达标' : `${remain} ml`;
    const tf = document.getElementById('tickFull');
    if (tf) {
      tf.textContent = t.water;
      document.getElementById('tick75').textContent = Math.round(t.water * 0.75);
      document.getElementById('tick50').textContent = Math.round(t.water * 0.5);
      document.getElementById('tick25').textContent = Math.round(t.water * 0.25);
    }
    const ws = document.getElementById('waterSlider');
    if (ws) {
      ws.max = t.water;
      ws.value = Math.min(t.water, drank);
      const wm = document.getElementById('waterSliderMax');
      if (wm) wm.textContent = t.water;
    }

    const slotsEl = document.getElementById('mealSlots');
    slotsEl.innerHTML = MEAL_SLOTS.map(slot => {
      const items = day.foods[slot.id] || [];
      const slotProt = Math.round(items.reduce((a, b) => a + (Number(b.protein) || 0), 0) * 10) / 10;
      const slotCal = Math.round(items.reduce((a, b) => a + (Number(b.cal) || 0), 0));
      return `
        <div class="meal-card">
          <div class="meal-head">
            <div>
              <div class="meal-title">${slot.title}</div>
              <div class="meal-target">${slot.target}</div>
            </div>
            <div class="meal-head-right">
              <span class="badge ${slotProt > 0 ? 'green' : 'subtle'}">${slotProt}g 蛋白 · ${slotCal} kcal</span>
              <button type="button" class="meal-add-btn" data-slot="${slot.id}">+ 添加</button>
            </div>
          </div>
          <div class="meal-items">
            ${items.length === 0
              ? `<div class="empty-hint">暂未记录，可在下方一键添加</div>`
              : items.map((item, idx) => `
                  <div class="food-entry" data-slot="${slot.id}" data-idx="${idx}" title="点击修改克重与营养数字">
                    <div class="food-entry-main">
                      ${item.thumb ? `<img src="${item.thumb}" class="food-thumb" data-slot="${slot.id}" data-idx="${idx}" alt="${item.name}" title="点击查看大图" />` : ''}
                      <div>
                        <div>${item.name}<span class="food-edit-hint">✎ 改数值</span></div>
                        <div class="food-entry-meta">${item.cal} kcal · 蛋白 ${item.protein}g · 碳水 ${item.carb || 0}g · 脂肪 ${item.fat || 0}g${item.alcohol ? ' · 🍺酒精' : ''}</div>
                      </div>
                    </div>
                    <button class="food-del" data-slot="${slot.id}" data-idx="${idx}" title="删除">×</button>
                  </div>
                `).join('')
            }
          </div>
          ${slot.quickGroups ? `
            <div class="meal-quick-groups">
              ${slot.quickGroups.map((grp, gi) => `
                <div class="meal-qgroup">
                  <div class="meal-qgroup-label">${grp.label}</div>
                  <div class="meal-qgroup-row">
                    ${grp.items.map((q, qi) => `
                      <button type="button" class="meal-qchip" data-slot="${slot.id}" data-gi="${gi}" data-qi="${qi}">${q.label}</button>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="meal-quick-row">
              ${(slot.quick || []).map((q, qi) => `
                <button type="button" class="meal-qchip" data-slot="${slot.id}" data-qi="${qi}">${q.label}</button>
              `).join('')}
            </div>
          `}
        </div>
      `;
    }).join('');

    slotsEl.querySelectorAll('.meal-add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openMealAddSheet(btn.dataset.slot);
      });
    });

    slotsEl.querySelectorAll('.meal-qchip').forEach(btn => {
      btn.addEventListener('click', () => {
        const slot = MEAL_SLOTS.find(s => s.id === btn.dataset.slot);
        const q = btn.dataset.gi !== undefined
          ? slot?.quickGroups?.[Number(btn.dataset.gi)]?.items?.[Number(btn.dataset.qi)]
          : slot?.quick?.[Number(btn.dataset.qi)];
        if (q) {
          addFood(slot.id, { ...q.food });
          showToast(`已添加「${q.food.name}」到${slot.title}`);
        }
      });
    });

    slotsEl.querySelectorAll('.food-entry').forEach(row => {
      row.addEventListener('click', e => {
        if (e.target.closest('.food-del') || e.target.closest('.food-thumb')) return;
        openEditFoodModal(row.dataset.slot, Number(row.dataset.idx));
      });
    });

    slotsEl.querySelectorAll('.food-del').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const d = getDay(currentDate);
        d.foods[btn.dataset.slot].splice(Number(btn.dataset.idx), 1);
        saveStore();
        renderAll();
      });
    });

    slotsEl.querySelectorAll('.food-thumb').forEach(img => {
      img.addEventListener('click', e => {
        e.stopPropagation();
        const d = getDay(currentDate);
        const item = d.foods[img.dataset.slot]?.[Number(img.dataset.idx)];
        if (item?.thumb) {
          document.getElementById('photoModalTitle').textContent = item.name;
          document.getElementById('photoModalImg').src = item.thumb;
          document.getElementById('photoModal').hidden = false;
        }
      });
    });

    updateAiStatusBadge();
    renderMyFoods();

    const catTabs = document.getElementById('foodCatTabs');
    if (catTabs) {
      catTabs.innerHTML = FOOD_CATEGORIES.map(c => `
        <button type="button" class="food-cat-btn ${c.id === activeFoodCat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
      `).join('');
      catTabs.querySelectorAll('.food-cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          // Clicking the active category again collapses the grid cleanly
          activeFoodCat = activeFoodCat === btn.dataset.cat ? '' : btn.dataset.cat;
          renderDiet();
        });
      });
    }

    const qGrid = document.getElementById('quickFoodGrid');
    const qStr = (foodLibQuery || '').trim().toLowerCase();

    // Keep the page clean: stay collapsed when no category is picked and search is empty
    if (!activeFoodCat && !qStr) {
      qGrid.innerHTML = '';
      qGrid.hidden = true;
      return;
    }
    qGrid.hidden = false;

    const myLibItems = (store.myFoods || []).map(f => ({
      cat: 'mine',
      name: f.name,
      unit: f.weight || '已保存',
      cal: f.cal,
      protein: f.protein,
      carb: f.carb || 0,
      fat: f.fat || 0,
      alcohol: f.alcohol || 0,
      thumb: f.thumb || ''
    }));
    const pool = activeFoodCat === 'mine'
      ? myLibItems
      : (!activeFoodCat || activeFoodCat === 'all')
        ? [...myLibItems, ...QUICK_FOODS]
        : QUICK_FOODS.filter(f => f.cat === activeFoodCat);

    const filteredFoods = pool.filter(f => {
      if (!qStr) return true;
      return `${f.name} ${f.unit || ''}`.toLowerCase().includes(qStr);
    });

    qGrid.innerHTML = filteredFoods.length === 0
      ? `<div class="empty-hint" style="grid-column:1/-1;">${activeFoodCat === 'mine' ? '还没有拍过/保存的食物，上方拍一张识别后就会自动存进来' : '没有找到匹配的食材，可以试试上面 AI 识图或下方自定义录入'}</div>`
      : filteredFoods.map((f, idx) => `
      <button class="qf-btn" data-qidx="${idx}">
        <div class="food-entry-main">
          ${f.thumb ? `<img src="${f.thumb}" class="food-thumb" style="width:32px;height:32px;" alt="${f.name}" />` : ''}
          <div>
            <div class="qf-name">${f.cat === 'mine' ? '⭐ ' : ''}${f.name}</div>
            <div class="qf-meta">${f.cal} kcal · 蛋白 ${f.protein}g${f.unit ? ` · ${f.unit}` : ''}</div>
          </div>
        </div>
      </button>
    `).join('');

    qGrid.querySelectorAll('.qf-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const food = filteredFoods[Number(btn.dataset.qidx)];
        const slot = document.getElementById('quickMealSlot').value;
        addFood(slot, {
          name: food.name,
          cal: food.cal,
          protein: food.protein,
          carb: food.carb,
          fat: food.fat,
          alcohol: food.alcohol || 0,
          ...(food.thumb ? { thumb: food.thumb } : {})
        });
        showToast(`已添加到「${MEAL_SLOTS.find(s => s.id === slot).title}」`);
      });
    });
  }

  let editingFoodRef = null; // { slot, idx, baseName, baseCal, baseProtein, baseCarb, baseFat }

  function openEditFoodModal(slot, idx) {
    const d = getDay(currentDate);
    const item = d.foods[slot]?.[idx];
    if (!item) return;
    const rawName = (item.name || '').trim();
    const multMatch = rawName.match(/\s*×\s*(\d+(?:\.\d+)?)$/);
    const curMult = multMatch ? (Number(multMatch[1]) || 1) : 1;
    const baseName = multMatch ? rawName.slice(0, multMatch.index).trim() : rawName;
    const baseCal = (Number(item.cal) || 0) / curMult;
    const baseProtein = (Number(item.protein) || 0) / curMult;
    const baseCarb = (Number(item.carb) || 0) / curMult;
    const baseFat = (Number(item.fat) || 0) / curMult;
    editingFoodRef = { slot, idx, baseName, baseCal, baseProtein, baseCarb, baseFat };

    document.getElementById('efName').value = rawName;
    document.getElementById('efSlot').value = slot;
    document.getElementById('efCal').value = Math.round(Number(item.cal) || 0);
    document.getElementById('efProtein').value = Math.round((Number(item.protein) || 0) * 10) / 10;
    document.getElementById('efCarb').value = Math.round((Number(item.carb) || 0) * 10) / 10;
    document.getElementById('efFat').value = Math.round((Number(item.fat) || 0) * 10) / 10;

    const ruler = document.getElementById('efRuler');
    if (ruler) {
      const clamped = Math.min(5, Math.max(0.25, Math.round(curMult * 4) / 4));
      ruler.value = clamped;
      document.getElementById('efRulerVal').textContent = `${clamped}×`;
    }
    document.getElementById('editFoodModal').hidden = false;
  }

  let mealAddSlot = 'meal1';
  let mealAddCat = 'all';
  let mealAddQuery = '';

  function openMealAddSheet(slotId) {
    mealAddSlot = slotId;
    mealAddCat = 'all';
    mealAddQuery = '';
    const slotTitle = MEAL_SLOTS.find(s => s.id === slotId)?.title || '这一餐';
    document.getElementById('mealAddTitle').textContent = `添加到「${slotTitle}」`;
    document.getElementById('mealAddSearch').value = '';
    renderMealAddSheet();
    document.getElementById('mealAddModal').hidden = false;
  }

  function renderMealAddSheet() {
    const catsEl = document.getElementById('mealAddCats');
    catsEl.innerHTML = FOOD_CATEGORIES.map(c => `
      <button type="button" class="food-cat-btn ${c.id === mealAddCat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
    `).join('');
    catsEl.querySelectorAll('.food-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        mealAddCat = btn.dataset.cat;
        renderMealAddSheet();
      });
    });

    const myItems = (store.myFoods || []).map(f => ({
      cat: 'mine', name: f.name, unit: f.weight || '已保存',
      cal: f.cal, protein: f.protein, carb: f.carb || 0, fat: f.fat || 0,
      alcohol: f.alcohol || 0, thumb: f.thumb || ''
    }));
    const pool = mealAddCat === 'mine'
      ? myItems
      : mealAddCat === 'all'
        ? [...myItems, ...QUICK_FOODS]
        : QUICK_FOODS.filter(f => f.cat === mealAddCat);
    const q = (mealAddQuery || '').trim().toLowerCase();
    const list = pool.filter(f => !q || `${f.name} ${f.unit || ''}`.toLowerCase().includes(q));

    const listEl = document.getElementById('mealAddList');
    listEl.innerHTML = list.length === 0
      ? `<div class="empty-hint" style="grid-column:1/-1;">没有找到匹配食物</div>`
      : list.map((f, i) => `
        <button type="button" class="qf-btn" data-idx="${i}">
          <div class="qf-name">${f.cat === 'mine' ? '⭐ ' : ''}${f.name}</div>
          <div class="qf-meta">${f.cal} kcal · ${f.protein}g 蛋白</div>
        </button>
      `).join('');

    listEl.querySelectorAll('.qf-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = list[Number(btn.dataset.idx)];
        if (!f) return;
        addFood(mealAddSlot, {
          name: f.name, cal: f.cal, protein: f.protein, carb: f.carb, fat: f.fat,
          alcohol: f.alcohol || 0, ...(f.thumb ? { thumb: f.thumb } : {})
        });
        const slotTitle = MEAL_SLOTS.find(s => s.id === mealAddSlot)?.title || '';
        showToast(`✓ 已把「${f.name}」加入${slotTitle}`);
      });
    });
  }

  function addFood(slot, food) {
    const day = getDay(currentDate);
    day.foods[slot].push(food);
    saveStore();
    renderAll();
  }

  // --- Smart Food: Photo + Brand Lookup + Optional Gemini AI ---
  function getActiveAiConfig() {
    const provider = store.settings.aiProvider || (store.settings.geminiKey ? 'gemini' : 'zhipu');
    const preset = AI_PROVIDERS[provider] || AI_PROVIDERS.zhipu;
    const apiKey = (store.settings.aiApiKey || (provider === 'gemini' ? store.settings.geminiKey : '') || '').trim();
    const endpoint = (provider === 'custom' ? store.settings.aiEndpoint : preset.endpoint) || preset.endpoint;
    const model = (store.settings.aiModel || '').trim() || preset.model;
    return { provider, label: preset.label, apiKey, endpoint, model };
  }

  function updateAiStatusBadge() {
    const cfg = getActiveAiConfig();
    const badge = document.getElementById('aiStatusBadge');
    const hasKey = Boolean(cfg.apiKey);
    if (badge) {
      badge.textContent = hasKey ? `${cfg.label} 已启用` : '本地品牌库模式';
      badge.className = hasKey ? 'badge green' : 'badge subtle';
    }
    const openBtn = document.getElementById('openAiKeyBtn');
    if (openBtn) openBtn.textContent = hasKey ? '切换/修改 AI' : '配置 AI Key';
  }

  function resizeImageToDataUrl(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function clearPendingPhoto() {
    pendingPhoto = null;
    const input = document.getElementById('foodPhotoInput');
    if (input) input.value = '';
    const img = document.getElementById('foodPhotoPreview');
    img.src = '';
    img.hidden = true;
    document.getElementById('photoPlaceholder').hidden = false;
    document.getElementById('photoClearBtn').hidden = true;
    document.getElementById('savePhotoManualBtn').hidden = true;
  }

  function saveToMyFoods(entry) {
    if (!store.myFoods) store.myFoods = [];
    const key = entry.name.trim().toLowerCase();
    const existing = store.myFoods.find(f => f.name.trim().toLowerCase() === key);
    if (existing) {
      existing.cal = entry.cal;
      existing.protein = entry.protein;
      existing.carb = entry.carb;
      existing.fat = entry.fat;
      existing.alcohol = entry.alcohol || 0;
      if (entry.thumb) existing.thumb = entry.thumb;
      existing.uses = (existing.uses || 1) + 1;
      existing.lastUsed = Date.now();
    } else {
      store.myFoods.unshift({
        name: entry.name.trim(),
        weight: entry.weight || '',
        cal: entry.cal,
        protein: entry.protein,
        carb: entry.carb,
        fat: entry.fat,
        alcohol: entry.alcohol || 0,
        thumb: entry.thumb || '',
        uses: 1,
        lastUsed: Date.now()
      });
      if (store.myFoods.length > 50) store.myFoods = store.myFoods.slice(0, 50);
    }
    store.myFoods.sort((a, b) => (b.lastUsed || 0) - (a.lastUsed || 0));
  }

  function renderMyFoods() {
    const sec = document.getElementById('myFoodsSection');
    const list = document.getElementById('myFoodsList');
    if (!sec || !list) return;
    const foods = store.myFoods || [];
    if (!foods.length) {
      sec.hidden = true;
      return;
    }
    sec.hidden = false;
    list.innerHTML = foods.slice(0, 12).map((f, idx) => `
      <div class="my-food-chip" data-midx="${idx}" title="点击直接记入当前所选餐次">
        <span>${f.name}</span>
        <small>${f.cal}kcal · ${f.protein}g蛋白</small>
        <button type="button" class="my-food-del" data-mdel="${idx}" title="移除">×</button>
      </div>
    `).join('');

    list.querySelectorAll('.my-food-chip').forEach(chip => {
      chip.addEventListener('click', e => {
        if (e.target.closest('.my-food-del')) return;
        const f = store.myFoods[Number(chip.dataset.midx)];
        if (!f) return;
        const slot = document.getElementById('smartSlot').value || 'meal1';
        f.uses = (f.uses || 1) + 1;
        f.lastUsed = Date.now();
        addFood(slot, {
          name: f.name,
          cal: f.cal,
          protein: f.protein,
          carb: f.carb || 0,
          fat: f.fat || 0,
          alcohol: f.alcohol || 0
        });
        showToast(`⚡ 已秒记「${f.name}」到${MEAL_SLOTS.find(s => s.id === slot).title}`);
      });
    });

    list.querySelectorAll('.my-food-del').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        store.myFoods.splice(Number(btn.dataset.mdel), 1);
        saveStore();
        renderMyFoods();
      });
    });
  }

  function renderBrandMatches(query) {
    const box = document.getElementById('brandMatchList');
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const myHits = (store.myFoods || []).filter(item => {
      const hay = `${item.name} ${item.weight || ''}`.toLowerCase();
      return terms.every(t => hay.includes(t));
    }).slice(0, 4).map(item => ({
      brand: '⭐ 我的已识别',
      name: item.name,
      weight: item.weight || '已保存份量',
      cal: item.cal,
      protein: item.protein,
      carb: item.carb || 0,
      fat: item.fat || 0,
      alcohol: item.alcohol || 0
    }));

    const brandHits = BRAND_FOODS.filter(item => {
      const hay = `${item.brand} ${item.name} ${item.weight} ${item.kw}`.toLowerCase();
      return terms.every(t => hay.includes(t));
    }).slice(0, 6);

    const hits = [...myHits, ...brandHits].slice(0, 6);

    if (hits.length === 0) {
      box.hidden = true;
      box.innerHTML = '';
      document.getElementById('smartHintText').textContent = store.settings.geminiKey
        ? '本地未命中，点「AI 识别热量与克重」直接查询'
        : '本地未命中，可配置 AI Key 识别，或直接下方手动录入';
      return;
    }
    document.getElementById('smartHintText').textContent = `命中 ${hits.length} 条品牌数据，点击自动填入`;
    box.hidden = false;
    box.innerHTML = hits.map((item, i) => `
      <button type="button" class="brand-match-item" data-bidx="${i}">
        <div class="bm-brand">${item.brand}</div>
        <div class="bm-name">${item.name} · ${item.weight}</div>
        <div class="bm-meta">${item.cal} kcal · 蛋白 ${item.protein}g · 碳 ${item.carb}g · 脂 ${item.fat}g</div>
      </button>
    `).join('');

    box.querySelectorAll('.brand-match-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = hits[Number(btn.dataset.bidx)];
        showSmartResult({
          title: `本地品牌匹配：${picked.brand}`,
          name: `${picked.brand} ${picked.name}`.trim(),
          weight: picked.weight,
          cal: picked.cal,
          protein: picked.protein,
          carb: picked.carb,
          fat: picked.fat,
          alcohol: picked.alcohol || 0,
          note: '来自内置品牌库，可根据你实际吃的份量微调数值。'
        });
        box.hidden = true;
      });
    });
  }

  function updateSrAddBtnLabel() {
    const srSlot = document.getElementById('srSlot');
    const srAddBtn = document.getElementById('srAddBtn');
    if (!srSlot || !srAddBtn) return;
    const label = MEAL_SLOTS.find(s => s.id === srSlot.value)?.title || '这一餐';
    srAddBtn.textContent = `一键记入「${label}」`;
  }

  function showSmartResult(res) {
    pendingResult = { alcohol: res.alcohol || 0 };
    document.getElementById('srTitle').textContent = res.title || '识别结果（可微调）';
    document.getElementById('srWeightBadge').textContent = res.weight || '约 1 份';
    document.getElementById('srNote').textContent = res.note || '';
    document.getElementById('srName').value = res.name || '';
    document.getElementById('srWeight').value = res.weight || '';
    document.getElementById('srCal').value = Math.round(Number(res.cal) || 0);
    document.getElementById('srProtein').value = Math.round((Number(res.protein) || 0) * 10) / 10;
    document.getElementById('srCarb').value = Math.round((Number(res.carb) || 0) * 10) / 10;
    document.getElementById('srFat').value = Math.round((Number(res.fat) || 0) * 10) / 10;
    const targetSlot = res.slot || document.getElementById('smartSlot').value || 'meal1';
    document.getElementById('srSlot').value = targetSlot;
    updateSrAddBtnLabel();
    document.getElementById('smartResultCard').hidden = false;
  }

  async function analyzeFoodWithGemini() {
    const query = document.getElementById('brandSearchInput').value.trim();
    const cfg = getActiveAiConfig();
    const apiKey = cfg.apiKey;

    if (!pendingPhoto && !query) {
      showToast('请先拍一张食物/营养表照片，或输入品牌/食物名');
      return;
    }

    // If no API key yet, try local match first or prompt user to add key
    if (!apiKey) {
      if (query) {
        renderBrandMatches(query);
      }
      showToast('请先点「配置 AI Key」，推荐国内直连免费的智谱 GLM-4V-Flash');
      document.getElementById('settingsBtn').click();
      return;
    }

    const btn = document.getElementById('aiAnalyzeBtn');
    const oldText = btn.textContent;
    btn.disabled = true;
    let elapsed = 0;
    btn.textContent = `识别中... 0s`;
    const elapsedTimer = setInterval(() => {
      elapsed++;
      btn.textContent = `识别中... ${elapsed}s`;
    }, 1000);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const prompt = `你是中文营养师。根据图片和文字估算实际吃下的克重与营养素。
若文字含数量/比例（如“吃了3块”“只吃一半”“2个”），严格按实际吃掉的量换算，不要按每100g计算。
若提到餐次（早餐->meal1，加餐->snack，晚餐->meal2，应酬/喝酒->extra），填入slot，否则""。
文字：${query || '无'}
只输出纯JSON（不要markdown、不要解释）：
{"name":"食物名","weight":"份量如3块(45g)","cal":数值,"protein":数值,"carb":数值,"fat":数值,"alcohol":0或1,"slot":"","note":"简短依据"}`;

      let data;
      if (cfg.provider === 'gemini') {
        const input = [{ type: 'text', text: prompt }];
        if (pendingPhoto) {
          input.push({
            type: 'image',
            data: pendingPhoto.aiBase64,
            mime_type: pendingPhoto.mimeType || 'image/jpeg'
          });
        }
        const resp = await fetch(cfg.endpoint, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: cfg.model,
            input,
            generation_config: { thinking_level: 'low' }
          })
        });
        data = await resp.json();
        if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
      } else {
        // OpenAI-compatible Vision API (Zhipu GLM-4V-Flash / Qwen-VL / SiliconFlow / Custom)
        if (!cfg.endpoint || !cfg.model) {
          throw new Error('请先在设置里填写接口地址和模型名称');
        }
        const content = [{ type: 'text', text: prompt }];
        if (pendingPhoto) {
          content.push({
            type: 'image_url',
            image_url: { url: `data:${pendingPhoto.mimeType || 'image/jpeg'};base64,${pendingPhoto.aiBase64}` }
          });
        }
        const resp = await fetch(cfg.endpoint, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: cfg.model,
            messages: [{ role: 'user', content }],
            temperature: 0.2
          })
        });
        data = await resp.json();
        if (!resp.ok) throw new Error(data?.error?.message || data?.msg || `HTTP ${resp.status}`);
      }

      // Robust text extraction across OpenAI-compatible & Gemini Interactions shapes
      const collectedTexts = [];
      const collectText = (node) => {
        if (!node) return;
        if (typeof node === 'string') {
          if (node.trim()) collectedTexts.push(node);
          return;
        }
        if (Array.isArray(node)) {
          node.forEach(collectText);
          return;
        }
        if (typeof node === 'object') {
          if (typeof node.text === 'string' && node.text.trim()) collectedTexts.push(node.text);
          if (typeof node.output_text === 'string' && node.output_text.trim()) collectedTexts.push(node.output_text);
          if (typeof node.content === 'string' && node.content.trim()) collectedTexts.push(node.content);
          else if (node.content) collectText(node.content);
          if (node.message) collectText(node.message);
          if (node.parts) collectText(node.parts);
          if (node.output) collectText(node.output);
          if (node.response) collectText(node.response);
        }
      };
      if (Array.isArray(data.choices)) collectText(data.choices);
      if (data.output_text) collectText(data.output_text);
      if (Array.isArray(data.outputs)) collectText(data.outputs);
      if (Array.isArray(data.steps)) collectText(data.steps);
      if (Array.isArray(data.candidates)) collectText(data.candidates);

      // Walk backwards to prefer the model's final JSON answer
      let parsed = null;
      for (let i = collectedTexts.length - 1; i >= 0; i--) {
        const cleaned = collectedTexts[i].replace(/```(?:json)?/gi, '').replace(/```/g, '');
        const m = cleaned.match(/\{[\s\S]*\}/);
        if (m) {
          try {
            const obj = JSON.parse(m[0]);
            if (obj && (obj.cal !== undefined || obj.name !== undefined || obj.protein !== undefined)) {
              parsed = obj;
              break;
            }
          } catch (_) {}
        }
      }
      if (!parsed) {
        console.warn('Unparsed Gemini response:', data);
        throw new Error('模型未返回有效营养 JSON，请重试或补充文字');
      }

      const validSlots = ['meal1', 'snack', 'meal2', 'extra'];
      const inferredSlot = validSlots.includes(parsed.slot) ? parsed.slot : '';
      showSmartResult({
        title: '✨ AI 识别完成（可微调）',
        name: parsed.name || query || '未命名食物',
        weight: parsed.weight || '约 1 份',
        cal: parsed.cal,
        protein: parsed.protein,
        carb: parsed.carb,
        fat: parsed.fat,
        alcohol: parsed.alcohol ? 1 : 0,
        slot: inferredSlot,
        note: parsed.note || '已根据图片/品牌与食用量估算，确认餐次后一键记入。'
      });
      showToast('识别成功，请核对后一键记入');
    } catch (err) {
      console.error(err);
      const msg = String(err.message || '');
      if (err.name === 'AbortError') {
        showToast('识别超时（超过 25 秒），请检查网络或重试');
      } else {
        showToast(
          msg.includes('Failed to fetch')
            ? '无法连接 Google AI 服务，请检查手机网络/代理后重试'
            : `识别失败：${msg || '请检查 API Key 或重试'}`
        );
      }
    } finally {
      clearInterval(elapsedTimer);
      clearTimeout(timeoutId);
      btn.disabled = false;
      btn.textContent = oldText;
    }
  }

  function renderSwaps() {
    const btnGrid = document.getElementById('scenarioButtons');
    btnGrid.innerHTML = SCENARIOS.map(sc => `
      <button class="scenario-btn ${sc.id === activeScenario ? 'active' : ''}" data-sc="${sc.id}">
        <div class="sc-icon">${sc.icon}</div>
        <div class="sc-title">${sc.title}</div>
        <div class="sc-sub">${sc.sub}</div>
      </button>
    `).join('');

    btnGrid.querySelectorAll('.scenario-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeScenario = btn.dataset.sc;
        renderSwaps();
      });
    });

    const sc = SCENARIOS.find(s => s.id === activeScenario) || SCENARIOS[0];
    const detail = document.getElementById('scenarioDetail');
    detail.innerHTML = `
      <div class="card-header wrap">
        <div>
          <h3>${sc.icon} ${sc.headline}</h3>
          <p class="card-sub">按这 3 步做，把今天的偏差降到最低</p>
        </div>
        ${sc.quickAction ? `<button class="primary-btn small" id="scQuickAddBtn">${sc.quickAction.label}</button>` : ''}
      </div>
      <div class="scenario-steps">
        ${sc.steps.map(st => `
          <div class="step-box">
            <div class="step-tag">${st.tag}</div>
            <p>${st.text}</p>
          </div>
        `).join('')}
      </div>
    `;
    const qaBtn = document.getElementById('scQuickAddBtn');
    if (qaBtn && sc.quickAction) {
      qaBtn.addEventListener('click', () => {
        addFood(sc.quickAction.slot, { ...sc.quickAction.food });
        showToast(`已记录：${sc.quickAction.food.name}`);
      });
    }
  }

  function renderProgress() {
    const entries = Object.keys(store.days).sort();
    const weights = entries
      .filter(ds => store.days[ds].weight !== '' && store.days[ds].weight != null)
      .map(ds => ({ ds, val: Number(store.days[ds].weight) }))
      .slice(-14);

    const waists = entries
      .filter(ds => store.days[ds].waist !== '' && store.days[ds].waist != null)
      .map(ds => ({ ds, val: Number(store.days[ds].waist) }));

    document.getElementById('progWeightNow').textContent = weights.length ? weights[weights.length - 1].val.toFixed(1) : '82.0';
    document.getElementById('progWaistNow').textContent = waists.length ? waists[waists.length - 1].val.toFixed(1) : '—';

    // Pull-up best
    let bestScore = -1;
    let bestLabel = '+5kg × 12';
    entries.forEach(ds => {
      const d = store.days[ds];
      ['pullup_wide', 'pullup_chin'].forEach(id => {
        (d.sets?.[id] || []).forEach(s => {
          if (!s.done) return;
          const wNum = parseFloat(String(s.weight).replace(/[^\d.-]/g, '')) || 0;
          const rNum = parseInt(String(s.reps).replace(/[^\d]/g, ''), 10) || 0;
          const score = wNum * 10 + rNum;
          if (score > bestScore && rNum > 0) {
            bestScore = score;
            bestLabel = `${wNum >= 0 ? '+' : ''}${wNum}kg × ${rNum}`;
          }
        });
      });
    });
    document.getElementById('progPullupBest').textContent = bestLabel;

    const totalCheckins = entries.filter(ds => store.days[ds].checkedIn).length;
    document.getElementById('progTotalCheckins').textContent = totalCheckins;

    // --- MacroFactor-style Adaptive TDEE ---
    const tdeeValEl = document.getElementById('tdeeValue');
    if (tdeeValEl) {
      const paired = entries.filter(ds => {
        const d = store.days[ds];
        return d && d.weight !== '' && d.weight != null && calcNutrition(d).cal >= 800;
      });
      const badge = document.getElementById('tdeeBadge');
      const note = document.getElementById('tdeeNote');
      const stTrain = document.getElementById('tdeeSuggestTrain');
      const stRest = document.getElementById('tdeeSuggestRest');

      if (paired.length >= 5) {
        const recent = paired.slice(-21);
        const firstW = Number(store.days[recent[0]].weight);
        const lastW = Number(store.days[recent[recent.length - 1]].weight);
        const avgCal = recent.reduce((s, ds) => s + calcNutrition(store.days[ds]).cal, 0) / recent.length;
        const d1 = new Date(recent[0]);
        const d2 = new Date(recent[recent.length - 1]);
        const spanDays = Math.max(3, Math.round((d2 - d1) / 86400000));
        const deltaKg = lastW - firstW;
        // 1kg body tissue ~= 7700 kcal; clamp to plausible human range
        const rawTdee = avgCal - (deltaKg * 7700) / spanDays;
        const estTdee = Math.round(Math.max(1900, Math.min(3400, rawTdee)));
        const sugTrain = Math.round((estTdee - 420) / 10) * 10;
        const sugRest = Math.round((estTdee - 620) / 10) * 10;
        tdeeValEl.innerHTML = `${estTdee} <small>kcal</small>`;
        stTrain.innerHTML = `${sugTrain} <small>kcal</small>`;
        stRest.innerHTML = `${sugRest} <small>kcal</small>`;
        badge.textContent = '已动态校准';
        badge.className = 'badge green';
        note.textContent = `基于最近 ${recent.length} 条记录（${spanDays} 天体重变化 ${deltaKg > 0 ? '+' : ''}${deltaKg.toFixed(1)} kg · 日均摄入 ${Math.round(avgCal)} kcal）自动推算。`;
      } else {
        tdeeValEl.innerHTML = `2480 <small>kcal</small>`;
        stTrain.innerHTML = `${store.settings.calTrain} <small>kcal</small>`;
        stRest.innerHTML = `${store.settings.calRest} <small>kcal</small>`;
        badge.textContent = `还差 ${5 - paired.length} 天`;
        badge.className = 'badge subtle';
        note.textContent = `按 190cm / 82kg / 40岁公式估算。再记录 ${5 - paired.length} 天「晨起体重 + 当日饮食 ≥ 800 kcal」，即可自动开启动态代谢校准！`;
      }
    }

    // --- Hevy-style Weekly Muscle Volume (last 7 days) ---
    const mvBox = document.getElementById('muscleVolumeBox');
    if (mvBox) {
      const buckets = {
        back: { label: '背部 / 拉力', sets: 0, target: 14 },
        chest: { label: '胸部 / 推力', sets: 0, target: 12 },
        shoulder: { label: '肩部（撑宽）', sets: 0, target: 8 },
        legs: { label: '腿臀', sets: 0, target: 12 },
        core: { label: '核心 / 腹肌', sets: 0, target: 10 },
        climb: { label: '攀岩握力 / 静挂', sets: 0, target: 6 }
      };
      for (let i = -6; i <= 0; i++) {
        const ds = shiftDate(currentDate, i);
        const d = store.days[ds];
        if (!d || !d.sets) continue;
        Object.entries(d.sets).forEach(([exId, sets]) => {
          const done = (sets || []).filter(s => s && s.done).length;
          if (!done) return;
          if (/pullup|pulldown|row|引体|下拉|划船|climb/.test(exId)) buckets.back.sets += done;
          if (/towel|dead_hang|farmers|cl_/.test(exId)) buckets.climb.sets += done;
          if (/pushup|chest|bench|fly|dip|triceps/.test(exId)) buckets.chest.sets += done;
          if (/pike|ohp|lat_raise|face_pull/.test(exId)) buckets.shoulder.sets += done;
          if (/squat|bulgarian|lunge|rdl|glute|leg_|calf|wall_sit|swing/.test(exId)) buckets.legs.sets += done;
          if (/hanging_leg|hang_leg|crunch|ab_wheel|plank|hollow|bear_crawl/.test(exId)) buckets.core.sets += done;
        });
      }
      mvBox.innerHTML = Object.values(buckets).map(b => {
        const pct = Math.min(100, Math.round((b.sets / b.target) * 100));
        return `
          <div class="mv-row">
            <div class="mv-head"><strong>${b.label}</strong><span>${b.sets} / ${b.target} 组</span></div>
            <div class="mv-bar"><div class="mv-fill" style="width:${pct}%;"></div></div>
          </div>
        `;
      }).join('');
    }

    // --- Hevy-style Personal Records (PRs) ---
    const prGrid = document.getElementById('prGrid');
    if (prGrid) {
      const prMap = {};
      entries.forEach(ds => {
        const d = store.days[ds];
        if (!d || !d.sets) return;
        Object.entries(d.sets).forEach(([exId, sets]) => {
          (sets || []).forEach(s => {
            if (!s || !s.done) return;
            const wRaw = String(s.weight || '');
            const rRaw = String(s.reps || '');
            const wNum = wRaw.startsWith('+') ? (parseFloat(wRaw.slice(1)) || 0) : (parseFloat(wRaw) || 0);
            const rNum = parseFloat(rRaw) || 0;
            if (rNum <= 0 || /\d{4,}/.test(rRaw)) return;
            const score = wNum * 10 + rNum;
            const meta = getExerciseById(d, exId);
            const name = meta?.ex?.name || exId;
            if (!prMap[exId] || score > prMap[exId].score) {
              const wLbl = /^[+-]?\d+(\.\d+)?$/.test(wRaw) ? `${wRaw}kg` : wRaw;
              const rLbl = /s|分|h/.test(rRaw) ? rRaw : `${rNum}次`;
              prMap[exId] = { name, label: `${wLbl} × ${rLbl}`, score };
            }
          });
        });
      });
      const topPrs = Object.values(prMap).sort((a, b) => b.score - a.score).slice(0, 6);
      prGrid.innerHTML = topPrs.length === 0
        ? `<div class="empty-hint" style="grid-column:1/-1;">完成一组打卡后自动记录个人最佳纪录！</div>`
        : topPrs.map(p => `
          <div class="pr-item">
            <div class="pr-name">${p.name}</div>
            <div class="pr-val">${p.label}</div>
          </div>
        `).join('');
    }

    // Weight SVG Chart
    const wBox = document.getElementById('weightChart');
    if (weights.length < 2) {
      wBox.innerHTML = `<div class="chart-empty">录入至少 2 天晨起体重后自动生成趋势曲线</div>`;
    } else {
      const goal = Number(store.settings.goalWeight) || 77.5;
      const vals = weights.map(w => w.val).concat([goal]);
      const min = Math.floor(Math.min(...vals) - 0.5);
      const max = Math.ceil(Math.max(...vals) + 0.5);
      const W = 460, H = 190, padL = 38, padR = 16, padT = 18, padB = 28;
      const x = i => padL + (i / (weights.length - 1)) * (W - padL - padR);
      const y = v => padT + (1 - (v - min) / Math.max(1, max - min)) * (H - padT - padB);
      const pts = weights.map((w, i) => `${x(i)},${y(w.val)}`).join(' ');
      const gy = y(goal);
      wBox.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}">
          <line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#10b981" stroke-dasharray="4 4" opacity="0.65" />
          <text x="${padL + 4}" y="${gy - 5}" fill="#34d399" font-size="10" font-family="JetBrains Mono, monospace">目标 ${goal}kg</text>
          <polyline fill="none" stroke="#f97316" stroke-width="2.5" points="${pts}" stroke-linejoin="round" stroke-linecap="round"/>
          ${weights.map((w, i) => `
            <circle cx="${x(i)}" cy="${y(w.val)}" r="3.5" fill="#f97316" />
            <text x="${x(i)}" y="${y(w.val) - 8}" text-anchor="middle" fill="#e4e4e7" font-size="10" font-family="JetBrains Mono, monospace">${w.val}</text>
            <text x="${x(i)}" y="${H - 8}" text-anchor="middle" fill="#71717a" font-size="10" font-family="JetBrains Mono, monospace">${w.ds.slice(5)}</text>
          `).join('')}
        </svg>
      `;
    }

    // Protein 7-day bar chart
    const pBox = document.getElementById('proteinChart');
    const pTarget = Number(store.settings.protein) || 150;
    const last7 = [];
    for (let i = -6; i <= 0; i++) {
      const ds = shiftDate(currentDate, i);
      const d = store.days[ds];
      last7.push({ ds, val: d ? calcNutrition(d).protein : 0 });
    }
    const maxP = Math.max(pTarget * 1.15, ...last7.map(x => x.val), 100);
    const W = 460, H = 190, padL = 34, padR = 14, padT = 18, padB = 28;
    const bw = (W - padL - padR) / 7 - 12;
    const py = v => padT + (1 - v / maxP) * (H - padT - padB);
    const ty = py(pTarget);
    pBox.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="${padL}" y1="${ty}" x2="${W - padR}" y2="${ty}" stroke="#10b981" stroke-dasharray="4 4" opacity="0.65" />
        <text x="${W - padR}" y="${ty - 5}" text-anchor="end" fill="#34d399" font-size="10" font-family="JetBrains Mono, monospace">目标 ${pTarget}g</text>
        ${last7.map((item, i) => {
          const xPos = padL + i * ((W - padL - padR) / 7) + 6;
          const barTop = py(item.val);
          const barH = Math.max(2, H - padB - barTop);
          const fill = item.val >= pTarget * 0.9 ? '#10b981' : (item.val >= pTarget * 0.55 ? '#f97316' : '#3f3f46');
          return `
            <rect x="${xPos}" y="${barTop}" width="${bw}" height="${barH}" rx="4" fill="${fill}" />
            <text x="${xPos + bw / 2}" y="${barTop - 5}" text-anchor="middle" fill="#e4e4e7" font-size="10" font-family="JetBrains Mono, monospace">${Math.round(item.val)}</text>
            <text x="${xPos + bw / 2}" y="${H - 8}" text-anchor="middle" fill="#71717a" font-size="10" font-family="JetBrains Mono, monospace">${item.ds.slice(5)}</text>
          `;
        }).join('')}
      </svg>
    `;

    // History list
    const hList = document.getElementById('historyList');
    const recent = entries.slice().reverse().slice(0, 14);
    if (!recent.length) {
      hList.innerHTML = `<div class="empty-hint">还没有历史记录，今天先打一次卡吧！</div>`;
    } else {
      hList.innerHTML = recent.map(ds => {
        const d = store.days[ds];
        const n = calcNutrition(d);
        const ws = calcWorkoutStats(d);
        return `
          <div class="history-row" data-date="${ds}">
            <div class="history-date">${ds} · ${weekdayName(ds)} ${d.checkedIn ? '<span class="badge green">已打卡</span>' : ''}</div>
            <div class="history-meta">
              <span>${ws.workout.label} (${ws.doneSets}/${ws.totalSets}组)</span>
              <span>蛋白 ${n.protein}g</span>
              <span>${n.cal} kcal</span>
              ${d.weight ? `<span>体重 ${d.weight}kg</span>` : ''}
            </div>
          </div>
        `;
      }).join('');
      hList.querySelectorAll('.history-row').forEach(r => {
        r.addEventListener('click', () => {
          currentDate = r.dataset.date;
          switchTab('today');
          renderAll();
        });
      });
    }
  }

  // Tabs
  function switchTab(tabId) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabId}`));
    document.querySelectorAll('.nav-tab, .m-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
    if (tabId === 'progress') renderProgress();
  }

  // Rest Timer
  function updateTimerDisplay() {
    const m = String(Math.floor(timerRemaining / 60)).padStart(2, '0');
    const s = String(timerRemaining % 60).padStart(2, '0');
    document.getElementById('timerDisplay').textContent = `${m}:${s}`;
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById('timerToggleBtn').textContent = '开始';
  }

  function toggleTimer() {
    if (timerInterval) {
      stopTimer();
      return;
    }
    if (timerRemaining <= 0) timerRemaining = timerSec;
    document.getElementById('timerToggleBtn').textContent = '暂停';
    timerInterval = setInterval(() => {
      timerRemaining--;
      updateTimerDisplay();
      if (timerRemaining <= 0) {
        stopTimer();
        showToast('⏰ 休息结束，开始下一组！');
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = 660;
          osc.connect(ctx.destination);
          osc.start();
          setTimeout(() => osc.stop(), 180);
        } catch (e) {}
      }
    }, 1000);
  }

  // Event Wiring
  function bindEvents() {
    document.querySelectorAll('.nav-tab, .m-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jump));
    });

    document.getElementById('prevDayBtn').addEventListener('click', () => {
      currentDate = shiftDate(currentDate, -1);
      renderAll();
    });
    document.getElementById('nextDayBtn').addEventListener('click', () => {
      currentDate = shiftDate(currentDate, 1);
      renderAll();
    });
    document.getElementById('todayBtn').addEventListener('click', () => {
      currentDate = todayStr();
      renderAll();
    });
    document.getElementById('datePicker').addEventListener('change', e => {
      if (e.target.value) {
        currentDate = e.target.value;
        renderAll();
      }
    });

    document.getElementById('switchScheduleBtn').addEventListener('click', () => switchTab('workout'));

    document.getElementById('dailyCheckinBtn').addEventListener('click', () => {
      const d = getDay(currentDate);
      d.checkedIn = !d.checkedIn;
      saveStore();
      renderAll();
      showToast(d.checkedIn ? '🎉 今日打卡完成！' : '已取消今日打卡');
    });

    const addQuickWater = () => {
      const d = getDay(currentDate);
      d.water = Math.max(0, (d.water || 0) + 250);
      saveStore();
      renderAll();
      showToast('💧 +250ml 饮水已记录');
    };
    document.getElementById('quickWaterBtn').addEventListener('click', addQuickWater);
    document.getElementById('stripWaterBtn')?.addEventListener('click', addQuickWater);

    document.querySelectorAll('.water-add').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = getDay(currentDate);
        d.water = Math.max(0, (d.water || 0) + Number(btn.dataset.ml));
        saveStore();
        renderAll();
      });
    });

    document.getElementById('waterCustomForm').addEventListener('submit', e => {
      e.preventDefault();
      const inp = document.getElementById('waterCustomInput');
      const ml = Math.round(Number(inp.value) || 0);
      if (ml <= 0) return;
      const d = getDay(currentDate);
      d.water = Math.max(0, (d.water || 0) + ml);
      inp.value = '';
      saveStore();
      renderAll();
      showToast(`💧 喝掉 ${ml} ml，瓶里的水又少了一截！`);
    });

    // Horizontal water slider (prevents accidental vertical page-scroll touches!)
    const waterSlider = document.getElementById('waterSlider');
    if (waterSlider) {
      const updateWaterVisual = (drank, target) => {
        const clampedRemain = Math.max(0, target - drank);
        const pct = (clampedRemain / Math.max(1, target)) * 100;
        const bl = document.getElementById('bottleLiquid');
        if (bl) {
          bl.style.height = `${pct}%`;
          bl.classList.toggle('done', clampedRemain === 0);
        }
        const br = document.getElementById('bottleRemainLabel');
        if (br) br.textContent = clampedRemain === 0 ? '✓ 达标' : `${clampedRemain} ml`;
        const wr = document.getElementById('waterRemainText');
        if (wr) {
          wr.textContent = clampedRemain === 0 ? '已喝完!' : clampedRemain;
          wr.parentElement.classList.toggle('done', clampedRemain === 0);
        }
        document.getElementById('waterCurrentText').textContent = `${drank} ml`;
      };
      waterSlider.addEventListener('input', () => {
        const d = getDay(currentDate);
        const t = getTargets(d);
        const drank = Math.max(0, Math.min(t.water, Number(waterSlider.value) || 0));
        d.water = drank;
        updateWaterVisual(drank, t.water);
      });
      waterSlider.addEventListener('change', () => {
        const d = getDay(currentDate);
        const t = getTargets(d);
        saveStore();
        renderAll();
        showToast(d.water >= t.water ? '🎉 今日饮水目标已达标！' : `💧 已记录喝水 ${d.water} ml`);
      });
    }

    document.querySelectorAll('.mode-switch .mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = getDay(currentDate);
        d.workoutMode = btn.dataset.mode;
        const allowed = WORKOUT_MODES[d.workoutMode];
        if (!allowed.includes(d.workoutType)) d.workoutType = allowed[0];
        saveStore();
        renderAll();
        showToast(d.workoutMode === 'gym' ? '已切换至：🏋️ 健身房模式' : '已切换至：🏠 徒手 / 居家模式');
      });
    });

    document.getElementById('customExForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('ceName').value.trim();
      const sets = Math.min(10, Math.max(1, Number(document.getElementById('ceSets').value) || 3));
      const reps = document.getElementById('ceReps').value.trim() || '10-12';
      if (!name) return;
      const d = getDay(currentDate);
      if (!d.customExercises) d.customExercises = [];
      d.customExercises.push({
        id: `custom_${Date.now()}`,
        type: d.workoutType,
        isCustom: true,
        name,
        target: `${sets} 组 × ${reps} 次`,
        defaultWeight: '自选',
        defaultReps: reps,
        sets,
        cue: '自定义动作，控制好发力节奏'
      });
      saveStore();
      e.target.reset();
      document.getElementById('ceSets').value = 3;
      document.getElementById('ceReps').value = '10-12';
      renderAll();
      showToast(`已添加动作：${name}`);
    });

    // Body metrics autosave
    const fieldMap = {
      inputWeight: 'weight',
      inputWaist: 'waist',
      inputSteps: 'steps',
      inputSleep: 'sleep',
      inputNotes: 'notes'
    };
    Object.entries(fieldMap).forEach(([id, key]) => {
      document.getElementById(id).addEventListener('change', e => {
        const d = getDay(currentDate);
        d[key] = e.target.value;
        saveStore();
        renderAll();
      });
    });

    // Custom food photo upload
    let cfPendingThumb = '';
    const cfPhotoInput = document.getElementById('cfPhotoInput');
    const clearCfPhoto = () => {
      cfPendingThumb = '';
      if (cfPhotoInput) cfPhotoInput.value = '';
      document.getElementById('cfThumbWrap').hidden = true;
      document.getElementById('cfThumbImg').src = '';
      document.getElementById('cfPhotoBtnText').textContent = '拍照 / 上传食物照片（可选）';
    };
    if (cfPhotoInput) {
      cfPhotoInput.addEventListener('change', async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          cfPendingThumb = await resizeImageToDataUrl(file, 260, 0.65);
          document.getElementById('cfThumbImg').src = cfPendingThumb;
          document.getElementById('cfThumbWrap').hidden = false;
          document.getElementById('cfPhotoBtnText').textContent = '重拍 / 更换照片';
          showToast('照片已附上');
        } catch (err) {
          showToast('读取照片失败，请重试');
        }
      });
    }
    document.getElementById('cfPhotoClearBtn')?.addEventListener('click', clearCfPhoto);

    // Custom food form
    document.getElementById('customFoodForm').addEventListener('submit', e => {
      e.preventDefault();
      const slot = document.getElementById('cfSlot').value;
      const name = document.getElementById('cfName').value.trim();
      const cal = Number(document.getElementById('cfCal').value) || 0;
      const protein = Number(document.getElementById('cfProtein').value) || 0;
      const carb = Number(document.getElementById('cfCarb').value) || 0;
      const fat = Number(document.getElementById('cfFat').value) || 0;
      if (!name) return;
      const entry = { name, cal, protein, carb, fat, ...(cfPendingThumb ? { thumb: cfPendingThumb } : {}) };
      saveToMyFoods(entry);
      addFood(slot, entry);
      e.target.reset();
      clearCfPhoto();
      showToast(`已添加「${name}」并存入食品库`);
    });

    // Keep-style 60-min Workout Session Timer
    let sessionElapsed = 0;
    let sessionInterval = null;
    const renderSessionClock = () => {
      const m = String(Math.floor(sessionElapsed / 60)).padStart(2, '0');
      const s = String(sessionElapsed % 60).padStart(2, '0');
      const cl = document.getElementById('sessionClock');
      if (cl) cl.textContent = `${m}:${s}`;
      const bar = document.getElementById('sessionProgressFill');
      if (bar) bar.style.width = `${Math.min(100, (sessionElapsed / 3600) * 100)}%`;
    };
    const sessionToggleBtn = document.getElementById('sessionToggleBtn');
    const sessionResetBtn = document.getElementById('sessionResetBtn');
    if (sessionToggleBtn) {
      sessionToggleBtn.addEventListener('click', () => {
        if (sessionInterval) {
          clearInterval(sessionInterval);
          sessionInterval = null;
          sessionToggleBtn.textContent = '▶ 继续训练';
        } else {
          sessionInterval = setInterval(() => {
            sessionElapsed++;
            renderSessionClock();
            if (sessionElapsed === 3600) {
              showToast('🎉 已满 60 分钟！收尾拉伸吧');
            }
          }, 1000);
          sessionToggleBtn.textContent = '⏸ 暂停计时';
        }
      });
    }
    if (sessionResetBtn) {
      sessionResetBtn.addEventListener('click', () => {
        clearInterval(sessionInterval);
        sessionInterval = null;
        sessionElapsed = 0;
        renderSessionClock();
        if (sessionToggleBtn) sessionToggleBtn.textContent = '▶ 开始训练';
      });
    }

    // Timer
    document.querySelectorAll('.timer-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        stopTimer();
        timerSec = Number(btn.dataset.sec);
        timerRemaining = timerSec;
        updateTimerDisplay();
      });
    });
    document.getElementById('timerToggleBtn').addEventListener('click', toggleTimer);
    document.getElementById('timerResetBtn').addEventListener('click', () => {
      stopTimer();
      timerRemaining = timerSec;
      updateTimerDisplay();
    });

    // Settings Modal
    const modal = document.getElementById('settingsModal');
    const syncProviderUI = (resetModel = false) => {
      const p = document.getElementById('setAiProvider').value;
      const preset = AI_PROVIDERS[p] || AI_PROVIDERS.zhipu;
      document.getElementById('aiProviderGuide').textContent = preset.guide;
      const isCustom = p === 'custom';
      document.getElementById('aiEndpointField').hidden = !isCustom;
      document.getElementById('aiModelField').hidden = false;
      const modelInput = document.getElementById('setAiModel');
      if (resetModel || !modelInput.value.trim()) {
        modelInput.value = preset.model || '';
      }
      modelInput.placeholder = preset.model || '输入模型名称';
    };
    document.getElementById('setAiProvider').addEventListener('change', () => syncProviderUI(true));

    const openSettings = () => {
      document.getElementById('setCalTrain').value = store.settings.calTrain;
      document.getElementById('setCalRest').value = store.settings.calRest;
      document.getElementById('setProtein').value = store.settings.protein;
      document.getElementById('setWater').value = store.settings.water;
      document.getElementById('setSteps').value = store.settings.steps;
      document.getElementById('setGoalWeight').value = store.settings.goalWeight;
      document.getElementById('setSetsTarget').value = store.settings.setsTarget || 16;
      const activeProvider = store.settings.aiProvider || (store.settings.geminiKey ? 'gemini' : 'zhipu');
      document.getElementById('setAiProvider').value = activeProvider;
      document.getElementById('setAiApiKey').value = store.settings.aiApiKey || (activeProvider === 'gemini' ? store.settings.geminiKey : '') || '';
      document.getElementById('setAiEndpoint').value = store.settings.aiEndpoint || '';
      document.getElementById('setAiModel').value = store.settings.aiModel || '';
      document.getElementById('setSaveThumbs').checked = store.settings.saveThumbs !== false;
      syncProviderUI();
      modal.hidden = false;
    };
    document.getElementById('settingsBtn').addEventListener('click', openSettings);
    document.getElementById('openAiKeyBtn').addEventListener('click', openSettings);
    document.getElementById('closeSettingsBtn').addEventListener('click', () => modal.hidden = true);
    modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });

    document.getElementById('saveSettingsBtn').addEventListener('click', () => {
      store.settings.calTrain = Number(document.getElementById('setCalTrain').value) || 2050;
      store.settings.calRest = Number(document.getElementById('setCalRest').value) || 1850;
      store.settings.protein = Number(document.getElementById('setProtein').value) || 150;
      store.settings.water = Number(document.getElementById('setWater').value) || 2500;
      store.settings.steps = Number(document.getElementById('setSteps').value) || 8500;
      store.settings.goalWeight = Number(document.getElementById('setGoalWeight').value) || 77.5;
      store.settings.setsTarget = Math.min(40, Math.max(4, Number(document.getElementById('setSetsTarget').value) || 16));
      const p = document.getElementById('setAiProvider').value;
      const key = document.getElementById('setAiApiKey').value.trim();
      store.settings.aiProvider = p;
      store.settings.aiApiKey = key;
      if (p === 'gemini') store.settings.geminiKey = key;
      store.settings.aiEndpoint = document.getElementById('setAiEndpoint').value.trim();
      store.settings.aiModel = document.getElementById('setAiModel').value.trim();
      store.settings.saveThumbs = document.getElementById('setSaveThumbs').checked;
      saveStore();
      modal.hidden = true;
      renderAll();
      showToast(`已保存设置（${AI_PROVIDERS[p]?.label || p}）`);
    });

    // Smart food photo upload & brand search events
    document.getElementById('foodPhotoInput').addEventListener('change', async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const aiDataUrl = await resizeImageToDataUrl(file, 768, 0.78);
        const thumbUrl = await resizeImageToDataUrl(file, 260, 0.65);
        pendingPhoto = {
          aiBase64: aiDataUrl.split(',')[1],
          mimeType: 'image/jpeg',
          thumbUrl
        };
        const preview = document.getElementById('foodPhotoPreview');
        preview.src = thumbUrl;
        preview.hidden = false;
        document.getElementById('photoPlaceholder').hidden = true;
        document.getElementById('photoClearBtn').hidden = false;
        document.getElementById('savePhotoManualBtn').hidden = false;
        showToast('照片已就绪，点「AI 识别」或手动保存');
      } catch (err) {
        showToast('读取图片失败，请换一张图片');
      }
    });

    document.getElementById('photoClearBtn').addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      clearPendingPhoto();
    });

    document.getElementById('brandSearchInput').addEventListener('input', e => {
      renderBrandMatches(e.target.value);
    });

    const foodLibSearch = document.getElementById('foodLibSearch');
    if (foodLibSearch) {
      foodLibSearch.addEventListener('input', e => {
        foodLibQuery = e.target.value;
        renderDiet();
      });
    }

    document.getElementById('aiAnalyzeBtn').addEventListener('click', analyzeFoodWithGemini);

    document.getElementById('savePhotoManualBtn').addEventListener('click', () => {
      const q = document.getElementById('brandSearchInput').value.trim();
      showSmartResult({
        title: '保存照片并手动填写营养',
        name: q || '拍照食物',
        weight: '约 1 份',
        cal: 0,
        protein: 0,
        carb: 0,
        fat: 0,
        note: '填入热量/蛋白后点击记入，照片缩略图会一起保存在记录里。'
      });
    });

    document.getElementById('srSlot').addEventListener('change', e => {
      document.getElementById('smartSlot').value = e.target.value;
      updateSrAddBtnLabel();
    });

    document.getElementById('smartSlot').addEventListener('change', e => {
      document.getElementById('srSlot').value = e.target.value;
      updateSrAddBtnLabel();
    });

    document.querySelectorAll('.sr-mult-group .mini-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = Number(btn.dataset.mult) || 1;
        document.getElementById('srCal').value = Math.round((Number(document.getElementById('srCal').value) || 0) * m);
        document.getElementById('srProtein').value = Math.round((Number(document.getElementById('srProtein').value) || 0) * m * 10) / 10;
        document.getElementById('srCarb').value = Math.round((Number(document.getElementById('srCarb').value) || 0) * m * 10) / 10;
        document.getElementById('srFat').value = Math.round((Number(document.getElementById('srFat').value) || 0) * m * 10) / 10;
        const wEl = document.getElementById('srWeight');
        const newW = `${wEl.value.trim()} ×${m}`.trim();
        wEl.value = newW;
        document.getElementById('srWeightBadge').textContent = newW;
        showToast(`已按 ×${m} 换算营养素`);
      });
    });

    document.getElementById('srAddBtn').addEventListener('click', () => {
      const slot = document.getElementById('srSlot').value || document.getElementById('smartSlot').value;
      const w = document.getElementById('srWeight').value.trim();
      const rawName = document.getElementById('srName').value.trim() || '食物';
      const entry = {
        name: w && !rawName.includes(w) ? `${rawName} (${w})` : rawName,
        cal: Number(document.getElementById('srCal').value) || 0,
        protein: Number(document.getElementById('srProtein').value) || 0,
        carb: Number(document.getElementById('srCarb').value) || 0,
        fat: Number(document.getElementById('srFat').value) || 0,
        alcohol: pendingResult?.alcohol || 0
      };
      if (pendingPhoto && store.settings.saveThumbs !== false) {
        entry.thumb = pendingPhoto.thumbUrl;
      }
      saveToMyFoods({ ...entry, weight: w });
      addFood(slot, entry);
      document.getElementById('smartResultCard').hidden = true;
      document.getElementById('brandSearchInput').value = '';
      document.getElementById('brandMatchList').hidden = true;
      clearPendingPhoto();
      pendingResult = null;
      showToast(`已记入并自动保存到食品库「⭐ 我拍过的」`);
    });

    document.getElementById('srCancelBtn').addEventListener('click', () => {
      document.getElementById('smartResultCard').hidden = true;
      pendingResult = null;
    });

    // Edit logged food modal
    const editFoodModal = document.getElementById('editFoodModal');
    document.getElementById('closeEditFoodBtn').addEventListener('click', () => editFoodModal.hidden = true);
    editFoodModal.addEventListener('click', e => { if (e.target === editFoodModal) editFoodModal.hidden = true; });
    // Sliding portion ruler (calculates cleanly from base unit, zero rounding drift!)
    const efRuler = document.getElementById('efRuler');
    if (efRuler) {
      efRuler.addEventListener('input', () => {
        if (!editingFoodRef) return;
        const m = Number(efRuler.value) || 1;
        document.getElementById('efRulerVal').textContent = `${m}×`;
        document.getElementById('efCal').value = Math.round(editingFoodRef.baseCal * m);
        document.getElementById('efProtein').value = Math.round(editingFoodRef.baseProtein * m * 10) / 10;
        document.getElementById('efCarb').value = Math.round(editingFoodRef.baseCarb * m * 10) / 10;
        document.getElementById('efFat').value = Math.round(editingFoodRef.baseFat * m * 10) / 10;
        document.getElementById('efName').value = m === 1
          ? editingFoodRef.baseName
          : `${editingFoodRef.baseName} ×${m}`;
      });
    }
    document.getElementById('efSaveBtn').addEventListener('click', () => {
      if (!editingFoodRef) return;
      const d = getDay(currentDate);
      const orig = d.foods[editingFoodRef.slot]?.[editingFoodRef.idx];
      if (!orig) return;
      const newSlot = document.getElementById('efSlot').value;
      const updated = {
        ...orig,
        name: document.getElementById('efName').value.trim() || orig.name,
        cal: Math.round(Number(document.getElementById('efCal').value) || 0),
        protein: Math.round((Number(document.getElementById('efProtein').value) || 0) * 10) / 10,
        carb: Math.round((Number(document.getElementById('efCarb').value) || 0) * 10) / 10,
        fat: Math.round((Number(document.getElementById('efFat').value) || 0) * 10) / 10
      };
      if (newSlot !== editingFoodRef.slot) {
        d.foods[editingFoodRef.slot].splice(editingFoodRef.idx, 1);
        d.foods[newSlot].push(updated);
      } else {
        d.foods[editingFoodRef.slot][editingFoodRef.idx] = updated;
      }
      saveStore();
      editFoodModal.hidden = true;
      editingFoodRef = null;
      renderAll();
      showToast('已更新食物数值');
    });
    document.getElementById('efDeleteBtn').addEventListener('click', () => {
      if (!editingFoodRef) return;
      const d = getDay(currentDate);
      d.foods[editingFoodRef.slot].splice(editingFoodRef.idx, 1);
      saveStore();
      editFoodModal.hidden = true;
      editingFoodRef = null;
      renderAll();
      showToast('已删除该条食物记录');
    });

    // Photo lightbox
    const photoModal = document.getElementById('photoModal');
    document.getElementById('closePhotoModalBtn').addEventListener('click', () => photoModal.hidden = true);
    photoModal.addEventListener('click', e => { if (e.target === photoModal) photoModal.hidden = true; });

    // Exercise demo modal
    const demoModal = document.getElementById('demoModal');
    document.getElementById('closeDemoModalBtn').addEventListener('click', () => demoModal.hidden = true);
    demoModal.addEventListener('click', e => { if (e.target === demoModal) demoModal.hidden = true; });

    const copyAndLaunchApp = async (appName, deepScheme, fallbackNote) => {
      const kw = activeDemoKeyword || '健身动作教学';
      try {
        await navigator.clipboard.writeText(kw);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = kw;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (__) {}
        document.body.removeChild(ta);
      }
      showToast(`✓ 已复制「${kw}」，${fallbackNote}`);
      if (deepScheme) {
        // Attempt launching the installed Android/iOS app directly
        setTimeout(() => { window.location.href = deepScheme; }, 220);
      }
    };
    document.getElementById('demoCopyDouyin')?.addEventListener('click', () => {
      const kw = encodeURIComponent(activeDemoKeyword || '健身动作');
      copyAndLaunchApp('抖音', `snssdk1128://search/result?keyword=${kw}`, '正在打开抖音搜索…');
    });
    document.getElementById('demoCopyXhs')?.addEventListener('click', () => {
      const kw = encodeURIComponent(activeDemoKeyword || '健身动作');
      copyAndLaunchApp('小红书', `xhsdiscover://search/result?keyword=${kw}`, '正在打开小红书搜索…');
    });

    // Custom dark bottom-sheet picker for weight / reps
    const setPickerModal = document.getElementById('setPickerModal');
    document.getElementById('closeSetPickerBtn').addEventListener('click', () => setPickerModal.hidden = true);
    setPickerModal.addEventListener('click', e => { if (e.target === setPickerModal) setPickerModal.hidden = true; });

    // Direct Meal Add Food Bottom Sheet
    const mealAddModal = document.getElementById('mealAddModal');
    document.getElementById('closeMealAddBtn').addEventListener('click', () => mealAddModal.hidden = true);
    mealAddModal.addEventListener('click', e => { if (e.target === mealAddModal) mealAddModal.hidden = true; });
    document.getElementById('mealAddSearch').addEventListener('input', e => {
      mealAddQuery = e.target.value;
      renderMealAddSheet();
    });
    document.getElementById('demoSaveUrlBtn').addEventListener('click', () => {
      if (!activeDemoExId) return;
      const url = document.getElementById('demoCustomUrlInput').value.trim();
      if (!store.demoLinks) store.demoLinks = {};
      if (url && /^https?:\/\//i.test(url)) {
        store.demoLinks[activeDemoExId] = url;
        document.getElementById('demoCustomOpenBtn').href = url;
        document.getElementById('demoCustomLinkWrap').hidden = false;
        saveStore();
        showToast('已保存你收藏的真人教学链接');
      } else if (!url) {
        delete store.demoLinks[activeDemoExId];
        document.getElementById('demoCustomLinkWrap').hidden = true;
        saveStore();
        showToast('已清除自定义链接');
      } else {
        showToast('请输入以 http:// 或 https:// 开头的有效链接');
      }
    });

    document.getElementById('exportDataBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lean-muscle-backup-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已导出备份文件');
    });

    document.getElementById('importDataInput').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && parsed.days) {
            store = {
              settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
              days: parsed.days,
              myFoods: Array.isArray(parsed.myFoods) ? parsed.myFoods : []
            };
            saveStore();
            renderAll();
            modal.hidden = true;
            showToast('备份已导入成功！');
          } else {
            showToast('备份文件格式不正确');
          }
        } catch (err) {
          showToast('解析 JSON 失败');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('resetDemoBtn').addEventListener('click', () => {
      if (confirm('确定要清空所有本地打卡记录吗？此操作无法撤销。')) {
        localStorage.removeItem(STORAGE_KEY);
        store = { settings: { ...DEFAULT_SETTINGS }, days: {} };
        saveStore();
        modal.hidden = true;
        renderAll();
        showToast('已重置全部数据');
      }
    });
  }

  // Boot
  bindEvents();
  updateTimerDisplay();
  renderAll();
})();
