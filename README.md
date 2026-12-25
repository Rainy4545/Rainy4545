<div align="center">

[![Rainy — 用 AI 辅助创造，持续学习与实践](./assets/profile-hero.svg)](https://github.com/Rainy4545)

**[中文](./README.md)** &nbsp;·&nbsp; [English](./README.en.md)

你好，我是 **Rainy**。用 AI 辅助创造，把想法做成可运行、可理解的项目。

[精选项目](#精选项目) · [探索方向](#探索方向) · [技术栈](#技术栈) · [数据面板](#数据面板) · [关于我](#关于我)

![LAST COMMIT](https://img.shields.io/github/last-commit/Rainy4545/Rainy4545?style=flat-square&label=LAST%20COMMIT&color=2EA043&labelColor=0d1117)
![FOLLOWERS](https://img.shields.io/github/followers/Rainy4545?style=flat-square&logo=github&label=FOLLOWERS&color=2EA043&labelColor=0d1117)
![STATUS](https://img.shields.io/badge/STATUS-BUILDING-2EA043?style=flat-square&labelColor=0d1117)

</div>

---

## 精选项目

从地理数据、AI 应用到可交互网页，用公开作品记录学习与实践。

<!-- 自动更新：脚本负责 PROJECTS 标记内的公开项目数据。 -->
<!-- PROJECTS:START -->

| 项目 | 说明 | 技术 |
|---|---|---|
| 🗺 **[永州研学平台](https://github.com/Rainy4545/Yongzhou-Research-and-Study-Platform)** | 沉浸式地理人文研学平台：天地图 GIS + 千问 AI 智能体 | React 19 · TypeScript · FastAPI · PostgreSQL |
| 🏺 **[景德镇陶瓷产业分析](https://github.com/Rainy4545/Jingdezhen-Ceramic-Industry-Analysis-Front-End-Website)** | 大赛项目：多页面产业分析前端，含 GIS 分析页 | HTML · CSS · JavaScript |
| 📍 **[疆小岚智绘国安足迹地图](https://github.com/Rainy4545/jxlshsj)** | 2026 暑假社会实践足迹地图，按点位记录实践路线 | HTML · 地图可视化 |

<!-- PROJECTS:END -->

> [!NOTE]
> 竞赛、课程与实践项目主要用于学习、复现和交流，不代表获奖或生产级服务承诺。

[浏览我的公开仓库 →](https://github.com/Rainy4545?tab=repositories)

## 探索方向

<p align="center">
  <img src="./assets/focus-map.svg" alt="三个学习方向：C/C++ 系统编程、千问与 Python 的 AI 工程化，以及 GIS 数据可视化与全栈开发" width="100%" />
</p>

| 方向 | 正在做的学习与探索 |
| :--- | :--- |
| **系统编程** | C / C++ 基础与工程组织；用 CMake、vcpkg 和 gdb 理解构建、依赖与调试。 |
| **AI 工程化** | 探索千问智能体、Python 与实际数据场景，关注模型如何融入应用。 |
| **地理可视化与全栈** | 以 GIS 为入口，学习 React、TypeScript、FastAPI、PostgreSQL，把数据变成可用界面。 |

<details>
<summary><b>🧭 展开 · 以公开研学平台为例看工程思路</b></summary>

从数据组织到交互呈现，探索 GIS 和 AI 如何与前后端协作。下图为学习与工程思路示意，不是线上部署图。

```mermaid
flowchart LR
    D["地理与人文数据"] --> G["GIS 检索"]
    D --> A["AI 智能体"]
    G --> U["React / TS 交互"]
    A --> U
    U --> S["FastAPI 服务"]
    S --> P[("PostgreSQL")]
```

</details>

<details>
<summary><b>🛠 展开 · 我的学习方法</b></summary>

- **先弄明白问题**：把需求、数据与边界写清楚。
- **从最小可用版本开始**：先验证核心流程，再逐步增加交互与细节。
- **再检查与迭代**：阅读文档、调试、记录问题和改进，让作品更容易复现。

</details>

## 技术栈

<!-- LANG / STACK / TOOLS 区块由原自动更新脚本维护。 -->
<div align="center">

**语言 · Languages**

<!-- LANG:START -->

![Stack](https://skillicons.dev/icons?i=c,cpp,python,ts,html,css,bash,postgres)

<!-- LANG:END -->

**框架与数据 · Frameworks & Data**

<!-- STACK:START -->

![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat-square&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![千问 AI](https://img.shields.io/badge/千问_AI-6E4AFF?style=flat-square)
![天地图 GIS](https://img.shields.io/badge/天地图_GIS-2E7D32?style=flat-square)

<!-- STACK:END -->

**工程与调试 · Toolchain**

<!-- TOOLS:START -->

![CMake](https://img.shields.io/badge/CMake-064F8C?style=flat-square&logo=cmake&logoColor=white)
![MinGW-w64](https://img.shields.io/badge/MinGW--w64-0078D6?style=flat-square&logo=windows&logoColor=white)
![vcpkg](https://img.shields.io/badge/vcpkg-5C2D91?style=flat-square)
![gdb](https://img.shields.io/badge/gdb-A42E2B?style=flat-square&logo=gnu&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white)

<!-- TOOLS:END -->

</div>

<sub>语言图标与公开仓库数据自动维护；工具与框架是学习和项目中使用或探索的方向，不是熟练度评级。</sub>

## 数据面板

<!-- SYSINFO 仍由原有 GitHub Actions 自动生成，只记录脚本统计的公开项目。 -->
<!-- SYSINFO:START -->

```console
rainy@github:~$ sysinfo
  REPOS       3     FOLLOWERS   3
  PROJECTS    3     STARS       0
  ARCHIVED    0     SINCE       2025-07
  FOCUS       GIS · AI 智能体 · 数据可视化

  REPOS BY LANGUAGE
    HTML         ████████████████████  2
    TypeScript   ██████████            1
```

<!-- SYSINFO:END -->

<sub>公开数据纯文本快照 · 每日自动刷新 · 面板不依赖第三方统计图片</sub>

## 关于我

`Rainy` &nbsp;·&nbsp; `#开源` `#竞赛` `#AI创造`

我在系统编程、AI 工程化和全栈开发之间持续学习。喜欢用小项目连接理论与实践，也乐于交流公开作品中的实现思路。

- **语言**：C · C++ · Python · SQL · HTML · JavaScript · TypeScript
- **工程工具**：CMake · MinGW-w64 · vcpkg · Git · gdb
- **公开实践**：永州研学、景德镇陶瓷产业分析、疆小岚社会实践足迹地图
- **联系**：[邮箱](mailto:rai9792284@gmail.com) · [GitHub](https://github.com/Rainy4545)

<details>
<summary><b>💻 打开 Rainy 的模拟终端</b></summary>

```console
rainy@github:~$ whoami
Rainy — learning by building

rainy@github:~$ cat focus.txt
systems programming
AI engineering
geo visualization & full-stack

rainy@github:~$ echo $MOTTO
Just keep myself. Learning in AI.
```

<sub>静态展示，不连接远程服务器。</sub>

</details>

<details>
<summary><b>🎈 更多小组件 · 仅供娱乐</b></summary>

<p align="center">
  <a href="https://ghfind.com/u/rainy4545?ref=badge">
    <img src="https://ghfind.com/api/card/rainy4545?theme=dark" alt="第三方 GitHub Roast 娱乐卡片" width="600" />
  </a>
</p>

卡片由 [ghfind.com](https://ghfind.com) 第三方生成，内容可能变化，仅供娱乐，不代表本人观点。

![Visitor count](https://komarev.com/ghpvc/?username=Rainy4545&color=2EA043&label=ACCESS+COUNT&style=flat-square)

</details>

---

<div align="center">

**Just keep myself. Learning in AI.**

持续学习 · 认真构建 · 不停止迭代

</div>
