export function getAIAssistantDemoResponse(userMessage: string): string {
  const message = userMessage.trim().toLocaleLowerCase();

  if (
    /\b(spark|sparking|smoke|gas|gas leak|structural|collapse)\b/.test(
      message,
    ) ||
    message.includes('burning smell') ||
    message.includes('water near electrical') ||
    message.includes('swollen battery')
  ) {
    return 'This may involve a safety hazard, and I cannot assess it remotely. Keep away from the affected area and contact a qualified technician or local emergency service as appropriate. Do not attempt repairs. This is a keyword-based demo response, not an actual diagnosis.';
  }

  if (
    /\b(stove|cooker|range|burner|hotplate|oven)\b/.test(message)
  ) {
    return 'For an electric stove concern, turn the controls off and note any displayed error code. Do not open the appliance, move it, or touch wiring. If there is smoke, sparks, a burning smell, unusual heat, or repeated breaker trips, stop using it and contact a qualified technician. This demo cannot diagnose the cause.';
  }

  if (/\b(switch|light|lighting|bulb|lamp)\b/.test(message)) {
    return 'For a light switch concern, check for warning signs from the outside only. If the switch is cool and undamaged, you may check the bulb after turning the light off and letting it cool. Never remove the switch cover or touch wiring. Contact an electrician for heat, buzzing, sparks, or a persistent fault. This is general demo guidance, not a diagnosis.';
  }

  if (/\b(adapter|charger|charging|power supply|plug)\b/.test(message)) {
    return 'For a power adapter concern, unplug it by holding the plug and check for visible damage. Use only a compatible, undamaged adapter. Do not open it or use it if it is hot, wet, smoking, or sparking. This demo cannot diagnose the cause.';
  }

  if (/\b(plumbing|water|leak|tap|faucet|drain|pipe|sink)\b/.test(message)) {
    return 'For a small plumbing leak, observe and document it from a dry, safe position. Keep away from electrical equipment near water. If you already know a safe, accessible shutoff valve, close it gently; do not force it. For a major leak, water near electricity, or a gas smell, move away and contact qualified help. This is general demo guidance, not a diagnosis.';
  }

  return 'I can offer general, safety-first demo information about an electric stove, light switch, power adapter, or basic water and plumbing. Tell me which one and what you have noticed. I cannot diagnose a fault; keep clear of hazards and contact a qualified technician when needed.';
}
