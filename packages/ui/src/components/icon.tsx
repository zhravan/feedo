"use client";

import type { IconProps as PhosphorIconProps } from "@phosphor-icons/react";
import * as PhosphorIcons from "@phosphor-icons/react";
import type { ComponentType } from "react";

export interface IconProps extends Omit<PhosphorIconProps, "ref"> {
  name: keyof typeof PhosphorIcons;
}

export function Icon({ name, size = 24, weight = "regular", ...props }: IconProps) {
  const IconComponent = PhosphorIcons[name] as ComponentType<PhosphorIconProps>;

  if (!IconComponent) {
    return null;
  }

  return <IconComponent size={size} weight={weight} {...props} />;
}
