---
title: "Introducing DXEX — DirectX Extended"
date: "2026-12-23"
summary: "DXEX is a high-performance graphics translation layer suite designed to translate Direct3D 9, Direct3D 10, and Direct3D 11 directly to native Direct3D 12 on Windows."
tags:
  - Announcement
  - D3D9
  - D3D10
  - D3D11
  - Direct3D 12
author: "Rohit Kumar"
coverImage: "/images/dx9-dx10-dx11-to-dx12.png"
---

**DXEX** (**DirectX Extended**) is a high-performance graphics translation layer suite designed to translate legacy and modern Microsoft DirectX graphics APIs directly to **native Direct3D 12 (D3D12)** on Windows. Developed and maintained by **Rohit Kumar**.

DXEX bridges classic and modern PC titles to the Direct3D 12 runtime with ultra-low CPU overhead, modern memory management, and stutter-free shader caching.

## How DXEX Works

```text
Game Application (x86 / x64)
  ├── D3D9  → D3D12   (Direct3D 9 Translation)
  ├── D3D10 → D3D12   (Direct3D 10 Translation)
  └── D3D11 → D3D12   (Direct3D 11 Translation)
          ↓
DXEX Direct3D 12 Core Engine
  • Native DXBC/DXIL pipeline state compilation
  • Native DXGI Presentation (IDXGISwapChain3/4)
          ↓
Direct3D 12 Hardware Driver & GPU (NVIDIA / AMD / Intel)
```

## Scope & Capabilities

### 1. Direct3D 9 to Direct3D 12

- Direct translation of D3D9/D3D9Ex draw submission, state management, and textures.
- On-the-fly D3D9 shader bytecode (DXSO) to Direct3D 12 DXBC container translation.
- Fixes common D3D9 limitations: modern VRAM addressing, alpha-test specialization, depth bias correction, and elimination of 32-bit RAM address space crashes.

### 2. Direct3D 10 to Direct3D 12

- Direct translation of Direct3D 10 / 10.1 rendering devices, pipeline state objects, and resource views to D3D12.
- Native DXBC shader execution, automated resource barrier management, and unified DXGI swapchain integration.
- Modernizes classic DX10 titles with enhanced frame pacing, variable refresh rate, and hardware-accelerated presentation.

### 3. Direct3D 11 to Direct3D 12

- High-throughput translation of Direct3D 11 rendering contexts to D3D12 command lists.
- Multi-threaded command recording, resource barrier management, and modern descriptor heap pooling.
- Unlocks D3D12 features such as enhanced frame pacing, variable refresh rate, and hardware-accelerated presentation for DX11 titles.

## Roadmap & Milestones

- **DX9 to DX12 (Initial Support):** *Skyrim (Legendary Edition)* and *Fallout: New Vegas*.
- **DX11 to DX12 (Initial Support):** *Skyrim Special Edition* and *Fallout 4*.
- **In Progress:** Stable Release **1.0.0**.
- **Future Goals:** More DX9/DX10/DX11 titles, improved CPU/GPU performance, better memory management, modern graphics features, and hardware stability.

## Repository Purpose & Licensing

The public GitHub repository at [github.com/dxex12/dxex](https://github.com/dxex12/dxex) is the **official public issue tracker, compatibility database, and release distribution portal** for the DXEX project.

**DXEX is proprietary software and remains closed source.** Source code is not hosted publicly, and pull requests containing code changes will not be accepted. If you know a game that works with DXEX, please submit a pull request to [`GAMES.md`](https://github.com/dxex12/dxex/blob/main/GAMES.md) or open a compatibility report on [GitHub Issues](https://github.com/dxex12/dxex/issues).



---

*DXEX is an independent, third-party software project and is not affiliated with, endorsed by, or officially connected with Microsoft Corporation.*
