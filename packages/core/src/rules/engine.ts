import type {
  Article,
  Rule,
  RuleAction,
  RuleCondition,
  RuleCriteria,
} from "./types";

export class RulesEngine {
  evaluateRule(rule: Rule, article: Article): boolean {
    if (!rule.enabled) {
      return false;
    }

    const criteria = rule.criteriaJson;
    const results = criteria.conditions.map((condition) =>
      this.evaluateCondition(condition, article)
    );

    switch (criteria.operator) {
      case "all":
        return results.every((r) => r);
      case "any":
        return results.some((r) => r);
      case "none":
        return !results.some((r) => r);
      default:
        return false;
    }
  }

  private evaluateCondition(condition: RuleCondition, article: Article): boolean {
    const { field, value } = condition;

    switch (field) {
      case "title_contains":
        return (
          typeof value === "string" &&
          article.title.toLowerCase().includes(value.toLowerCase())
        );

      case "title_regex":
        if (typeof value !== "string") return false;
        try {
          const regex = new RegExp(value, "i");
          return regex.test(article.title);
        } catch {
          return false;
        }

      case "author_contains":
        return (
          typeof value === "string" &&
          article.author?.toLowerCase().includes(value.toLowerCase()) === true
        );

      case "domain_in":
        try {
          const domains = Array.isArray(value) ? value : [value];
          const articleUrl = new URL(article.url);
          return domains.some((domain) => articleUrl.hostname.includes(domain));
        } catch {
          return false;
        }

      case "keyword_in":
        const keywords = Array.isArray(value) ? value : [value];
        const titleLower = article.title.toLowerCase();
        return keywords.some((keyword) => titleLower.includes(keyword.toLowerCase()));

      case "tag_in":
        if (!article.tags) return false;
        const tags = Array.isArray(value) ? value : [value];
        return tags.some((tag) => article.tags?.includes(tag));

      case "published_after":
        if (!article.publishedAt || typeof value !== "string") return false;
        return article.publishedAt > new Date(value);

      case "published_before":
        if (!article.publishedAt || typeof value !== "string") return false;
        return article.publishedAt < new Date(value);

      default:
        return false;
    }
  }

  applyActions(actions: RuleAction[], article: Article): Partial<Article> {
    const updates: Partial<Article> = {};

    for (const action of actions) {
      switch (action.action) {
        case "star":
          updates.starred = true;
          break;

        case "mark_read":
          updates.read = true;
          break;

        case "move_to_folder":
          if (action.value) {
            updates.folderId = action.value;
          }
          break;

        case "tag_add":
          if (action.value) {
            const currentTags = article.tags || [];
            if (!currentTags.includes(action.value)) {
              updates.tags = [...currentTags, action.value];
            }
          }
          break;

        case "notify":
          break;
      }
    }

    return updates;
  }

  processArticle(rules: Rule[], article: Article): Partial<Article> {
    let updates: Partial<Article> = {};

    for (const rule of rules) {
      if (this.evaluateRule(rule, article)) {
        const ruleUpdates = this.applyActions(rule.actionsJson, {
          ...article,
          ...updates,
        });
        updates = { ...updates, ...ruleUpdates };
      }
    }

    return updates;
  }
}

export const rulesEngine = new RulesEngine();

