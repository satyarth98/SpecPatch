import specs from "../knowledge/reporting-spec.json" with { type: "json" };

export function retrieveRequirements(request) {
  const normalized = request.toLowerCase();
  return specs.filter(spec => spec.keywords.some(term => new RegExp("\\b" + term + "\\b").test(normalized)));
}

export function planRequest(request, requirements) {
  return {
    request,
    steps: requirements.length ? [
      "Retrieve the relevant reporting requirements",
      "Inspect the Orders query",
      ...requirements.map(spec => "Generate " + spec.title.toLowerCase() + " code"),
      "Verify the generated code with sample orders"
    ] : [],
    requirements
  };
}
