"use client";

import ArticulatedHand, { type HandScrollTarget } from './ArticulatedHand';
import { LEFT_HAND_RIG, RIGHT_HAND_RIG } from './handRig';

interface HeroHandsProps {
  scrollController?: HandScrollTarget;
}

export default function HeroHands({ scrollController }: HeroHandsProps) {
  return (
    <div className="hero-hands-stage" aria-hidden="true">
      <ArticulatedHand rig={LEFT_HAND_RIG} delayMs={60} durationMs={1750} scrollController={scrollController} />
      <ArticulatedHand rig={RIGHT_HAND_RIG} delayMs={90} durationMs={1750} scrollController={scrollController} />
    </div>
  );
}
