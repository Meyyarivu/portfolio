// Lets project cards open the matching walkthrough in the concept lab.

export const LAB_DEMO_SLUGS = ["codelens", "rag-study-assistant", "ai-resume-analyzer", "naazhi"];
export const LAB_SELECT_EVENT = "lab:select-demo";

export function selectLabDemo(slug: string) {
  window.dispatchEvent(new CustomEvent<string>(LAB_SELECT_EVENT, { detail: slug }));
}
