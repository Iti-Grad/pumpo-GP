# Software Architecture Document (SAD) - Pumpo Platform

Welcome to the Software Architecture Document for **Pumpo**, an AI-driven personal training, coaching, and fitness community platform. This document outlines the technical design, architectural patterns, and integrations that power the Pumpo ecosystem.

---

## Table of Contents

1. [Executive Summary](./README.md)
2. [System Overview & High-Level Architecture](./system_overview.md)
3. [Folder Structure & Code Organization](./folder_structure.md)
4. [Design Patterns & Request Lifecycle](./design_patterns.md)
5. [Authentication & Authorization](./security_auth.md)
6. [Database Architecture & Schemas](./database.md)
7. [AI Workflows & Agents](./ai_architecture.md)
8. [Stripe Payment Integration](./stripe_integration.md)
9. [Error Handling, Logging, & Validation](./error_handling_logging.md)
10. [Configuration & Deployment Overview](./deployment_config.md)

---

## 1. Executive Summary

### 1.1 Document Purpose
This document provides a comprehensive blueprint of the software architecture of the Pumpo platform. It is designed to guide developers, system architects, and stakeholders in understanding how different systems are structured, how request lifecycles flow, and how security, AI, database models, and external integrations operate together.

### 1.2 Platform Concept
Pumpo is a modern, responsive web platform designed to bridge the gap between fitness coaches and their clients (customers) through automated, intelligent features. It allows coaches to design and version fitness and nutrition plans, while empowering clients to log daily activity, workouts, and nutrition. 

The platform's core value proposition lies in its **AI-driven coaching loop**:
* **Automated Weekly Check-Ins**: The system analyzes logged activity and generates specific, motivating check-in feedback.
* **Monthly Diagnostic Reports**: A deeper analysis evaluates customer adherence, identifies strengths/weaknesses, and computes a risk level (e.g., risk of dropping out or failing to hit goals).
* **AI Plan Adjustments**: Utilizing context models, the system proposes data-driven adjustments (e.g., changing exercise weights, sets, reps, or calorie targets) that coaches can review, refine, and approve.

### 1.3 Key Stakeholders & Users
* **Customers (Clients)**: Standard users who purchase coaching plans, track daily workouts and nutrition, upload progress photos, submit weekly check-ins, and engage with the community feed.
* **Coaches (Trainers)**: Fitness professionals who offer subscription packages, manage client rosters, customize workout and nutrition plans, review AI-proposed plan adjustments, and submit weekly adherence scores.
* **Administrators (Admins)**: Platform operators who monitor financial transactions, moderate the community feed, audit user registrations, and manage user restrictions or deactivations.
