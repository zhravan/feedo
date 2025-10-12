export type RuleCriteriaOperator = "any" | "all" | "none";

export type RuleConditionField =
  | "title_contains"
  | "title_regex"
  | "author_contains"
  | "domain_in"
  | "keyword_in"
  | "tag_in"
  | "published_after"
  | "published_before";

export interface RuleCondition {
  field: RuleConditionField;
  value: string | string[];
}

export interface RuleCriteria {
  operator: RuleCriteriaOperator;
  conditions: RuleCondition[];
}

export type RuleActionType =
  | "star"
  | "mark_read"
  | "move_to_folder"
  | "tag_add"
  | "notify";

export interface RuleAction {
  action: RuleActionType;
  value?: string;
}

export interface Rule {
  id: string;
  name: string;
  criteriaJson: RuleCriteria;
  actionsJson: RuleAction[];
  enabled: boolean;
}

export interface Article {
  id: string;
  title: string;
  author?: string;
  url: string;
  publishedAt?: Date;
  tags?: string[];
  folderId?: string;
  read: boolean;
  starred: boolean;
}

