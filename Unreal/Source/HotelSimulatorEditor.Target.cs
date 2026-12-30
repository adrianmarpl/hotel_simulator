using UnrealBuildTool;

public class HotelSimulatorEditorTarget : TargetRules
{
	public HotelSimulatorEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("HotelSimulator");
	}
}
