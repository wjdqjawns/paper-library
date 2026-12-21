---
id: forster2015imu
title: IMU_Preintegration_on_Manifold_for_Efficient_Visual-Inertial_Maximum-a-Posteriori_Estimation
pub_type: conference

# meta data in json
authors:
  - Christian Forster
  - Luca Carlone
  - Frank Dellaert
  - Davide Scaramuzza
publisher: Robotics Science and Systems Foundation
venue: RSS
date: 2015.07.13.
keyword:
abstract: >
  Recent results in monocular visual-inertial navigation (VIN) have shown that optimization-based approaches outperform filtering methods in terms of accuracy due to their capability to relinearize past states. However, the improvement comes at the cost of increased computational complexity. In this paper, we address this issue by preintegrating inertial measurements between selected keyframes. The preintegration allows us to accurately summarize hundreds of inertial measurements into a single relative motion constraint. Our first contribution is a preintegration theory that properly addresses the manifold structure of the rotation group and carefully deals with uncertainty propagation. The measurements are integrated in a local frame, which eliminates the need to repeat the integration when the linearization point changes while leaving the opportunity for belated bias corrections. The second contribution is to show that the preintegrated IMU model can be seamlessly integrated in a visual-inertial pipeline under the unifying framework of factor graphs. This enables the use of a structureless model for visual measurements, further accelerating the computation. The third contribution is an extensive evaluation of our monocular VIN pipeline: experimental results confirm that our system is very fast and demonstrates superior accuracy with respect to competitive state-of-the-art filtering and optimization algorithms, including off-the-shelf systems such as Google Tango.
doi: 10.15607/RSS.2015.XI.006
url: https://www.roboticsproceedings.org/rss11/p06.html
website:
bibtex: >
  @inproceedings{forster2015imu,
  title={IMU Preintegration on Manifold for Efficient Visual-Inertial Maximum-a-Posteriori Estimation},
  author={Forster, Christian and Carlone, Luca and Dellaert, Frank and Scaramuzza, Davide},
  booktitle={Proceedings of Robotics: Science and Systems},
  year={2015},
  address={Rome, Italy},
  month={July},
  doi={10.15607/RSS.2015.XI.006}
  }

# reading data in json
created: 2026.12.21.
updated: 2026.12.21.
status: reading
priority: 5
importance: 5
summary: >
  Visual-Inertial Navigation(VIN)의 계산 효율성과 추정 정확도를 개선하기 위해 keyframe 사이의 다수 IMU 측정값을 하나의 상대 운동 제약으로 요약하는 IMU Preintegration 기법을 제안한다. 회전의 SO(3) manifold 구조를 고려하여 preintegration을 수행하고, 불확실성 전파와 IMU bias의 사후 보정을 수학적으로 정립한다. 또한 Preintegrated IMU Factor와 Structureless Visual Factor를 Factor Graph에 통합하고 iSAM2 기반 Incremental Smoothing을 적용하여 과거 상태를 재선형화하면서도 효율적인 MAP 추정을 수행한다. 단안 Visual-Inertial Navigation 실험을 통해 기존 Filtering 및 Optimization 기법보다 우수한 정확도와 계산 효율성을 보인다.

# classification data in json
research_field:
  - robotics/visual-inertial-navigation
  - robotics/visual-inertial-odometry
  - robotics/slam
  - estimation/state-estimation
  - estimation/sensor-fusion
methods:
  - estimation/imu-preintegration
  - estimation/visual-inertial-estimation
  - estimation/maximum-a-posteriori-estimation
  - estimation/factor-graph-optimization
  - estimation/incremental-smoothing
  - estimation/uncertainty-propagation
  - estimation/imu-bias-correction
  - estimation/structureless-vision-factors
  - mathematics/lie-groups-and-manifolds
  - mathematics/so3-rotation-representation
  - optimization/nonlinear-least-squares
  - optimization/gauss-newton
applications:
  - visual-inertial-odometry
  - visual-inertial-slam
  - mobile-robot-localization
  - gps-denied-navigation
  - 3d-reconstruction
  - augmented-reality
---

# Paper Overview

> ## Research Structure
<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
  <div>

### 왼쪽 열 내용
  </div>

  <div>

### 오른쪽 열 내용

  </div>
</div>



## Research Problem
- 

## Motivation
- 

## Research Objective
- 

## Proposed Method
- 

## Main Contribution
1.
2.
3.

## Main Results
- 

## Limitations

---

# Core Contribution

## 1. System Model
- System:
- State:
- Input:
- Disturbance:
- Uncertainty:

## 2. Assumptions
1.
2.
3.

## 3. Existing Methods
- Conventional approach:
- Limitations:

## 4. Proposed Method

### Core Idea
- 

### Algorithm
1.
2.
3.

### Mathematical Formulation
- Key equations:
- Design parameters:
- Estimation/update law:

## 5. Theoretical Analysis

- Stability:
- Convergence:
- Performance:
- Conditions:

## 6. Validation

- Simulation:
- Experiment:
- Baselines:
- Evaluation metrics:
- Results:

---

# Technical Details

## Mathematical Derivations
- 

## Important Equations
- 

## Figures and Tables
- 

---

# Critical Review

## Strengths
- 

## Limitations
- 

## Applicability
- 

## My Evaluation
- 

---

# Questions

- [ ] 
- [ ] 
- [ ] 

# Research Ideas

- 

# Related Papers

- 

# Reference


---
© 2026 Beomjun Chung