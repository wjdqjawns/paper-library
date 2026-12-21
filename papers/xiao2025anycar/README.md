---
id: xiao2025anycar
title: Anycar_to_anywhere:_Learning_universal_dynamics_model_for_agile_and_adaptive_mobility
pub_type: conference

# meta data in json
authors:
  - Wenli Xiao
  - Haoru Xue
  - Tony Tao
  - Dvij Kalaria
  - John M. Dolan
  - Guanya Shi
publisher: IEEE
venue: ICRA
date: 2025.09.02.
keyword:
  - Training
  - Adaptation models
  - Robot control
  - Training data
  - Transformers
  - Robot learning
  - Mobile robots
  - Vehicle dynamics
  - State estimation
  - Tuning
abstract: >
  Recent works in the robot learning community have successfully introduced generalist models capable of controlling various robot embodiments across a wide range of tasks, such as navigation and locomotion. However, achieving agile control, which pushes the limits of robotic performance, still relies on specialist models that require extensive parameter tuning. To leverage generalist-model adaptability and flexibility while achieving specialist-level agility, we propose AnyCar, a transformer-based generalist dynamics model designed for agile control of various wheeled robots. To collect training data, we unify multiple simulators and leverage different physics backends to simulate vehicles with diverse sizes, scales, and physical properties across various terrains. With robust training and real-world fine-tuning, our model enables precise adaptation to different vehicles, even in the wild and under large state estimation errors. In real-world experiments, AnyCar shows both few-shot and zero-shot generalization across a wide range of vehicles and environments, where our model, combined with a sampling-based MPC, outperforms specialist models by up to 54%. These results represent a key step toward building a foundation model for agile wheeled robot control. AnyCar is fully open-source to support further research.
doi: 10.1109/ICRA55743.2025.11128396
url: https://ieeexplore.ieee.org/document/11128396
website: https://lecar-lab.github.io/anycar/
bibtex: >
  @inproceedings{xiao2025anycar,
  title={Anycar to anywhere: Learning universal dynamics model for agile and adaptive mobility},
  author={Xiao, Wenli and Xue, Haoru and Tao, Tony and Kalaria, Dvij and Dolan, John M and Shi, Guanya},
  booktitle={2025 IEEE International Conference on Robotics and Automation (ICRA)},
  pages={8819--8825},
  year={2025},
  organization={IEEE}
  }

# reading data in json
created: 2026.12.21.
updated: 2026.12.21.
status: reading
priority: 5
importance: 5
summary: >
  다양한 휠 기반 로봇의 민첩한 주행 제어를 위해 Transformer 기반 범용 동역학 모델 AnyCar를 제안한다. 다양한 시뮬레이터와 물리 엔진을 활용해 학습 데이터를 구축하고, 실제 환경에서의 fine-tuning을 통해 서로 다른 차량과 지형에 적응한다. Sampling-based MPC와 결합하여 적은 데이터 또는 추가 학습 없이도 다양한 차량에서 높은 제어 성능과 일반화 능력을 보인다.

# classification data in json
research_field:
  - robotics/mobile-robotics
  - control/model-based-control
  - control/adaptive-control
  - system-identification/dynamics-modeling
methods:
  - machine-learning/transformer
  - machine-learning/dynamics-model-learning
  - control/model-predictive-control
  - control/sampling-based-mpcpapers/xiao2025anycar
  - system-identification/sim-to-real
  - machine-learning/few-shot-learning
  - machine-learning/zero-shot-generalization
applications:
  - wheeled-robots
  - autonomous-driving
  - agile-mobility
  - off-road-navigation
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