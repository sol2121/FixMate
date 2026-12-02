export function getAIAssistantDemoResponse(userMessage: string): string {
  const message = userMessage.trim().toLocaleLowerCase();

  if (
    /\b(electricity|electrical|electric|wiring|wire|spark|sparking|smoke|gas|gas leak|structural|collapse|swollen battery)\b/.test(
      message,
    ) ||
    message.includes('burning smell') ||
    message.includes('water near electrical')
  ) {
    return 'This may involve a safety hazard, and I cannot assess it remotely. Keep away from the affected area and contact a qualified technician or local emergency service as appropriate. Do not attempt repairs. This is a keyword-based demo response, not an actual diagnosis.';
  }

  if (/\b(computer|laptop|pc|desktop|software|internet|wifi)\b/.test(message)) {
    return 'For a computer or IT concern, note the exact error message and when the issue started. If the device is operating normally and shows no signs of heat, liquid damage or battery problems, you may save your work and use the normal restart option. For repeated failures or possible data loss, contact a qualified IT technician. This demo cannot diagnose the cause.';
  }

  if (/\b(plumbing|water|leak|tap|faucet|drain|pipe)\b/.test(message)) {
    return 'For a plumbing concern, observe where and when the issue occurs from a safe, dry position, and keep away from electrical equipment near water. Avoid investigating pipes or using harsh drain chemicals. For a major leak, water near electricity, or any gas smell, move away and contact a qualified professional or local emergency service. This is general demo guidance, not a diagnosis.';
  }

  if (
    /\b(appliance|refrigerator|fridge|washer|washing machine|oven|dishwasher|freezer)\b/.test(
      message,
    )
  ) {
    return 'For an appliance concern, note the model and any displayed warning or error code. Do not open covers, handle wiring or move a heavy appliance. If you notice smoke, sparks, unusual heat, a burning smell or a gas odor, keep clear and contact a qualified technician or local emergency service. This demo cannot determine the cause.';
  }

  if (
    /\b(electronics|electronic|phone|mobile|television|tv|device|charger|battery)\b/.test(
      message,
    )
  ) {
    return 'For an electronics issue, note the device model and any message on screen. Do not use visibly damaged accessories or open the device. If a battery is swollen, unusually hot, wet, smoking or has a burning smell, stop using it and contact a qualified technician. This is a general demo response, not a diagnosis.';
  }

  return 'I can offer general demo information for computer/IT, plumbing, appliances or electronics. Tell me which category and what you have noticed. I cannot diagnose a fault; for electrical, gas, structural or other hazardous situations, keep clear and contact a qualified technician or local emergency service.';
}
