import { IsArray, IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import { CaptureSlot } from './entities';
export class CreateAnalysisDto { @IsString() @IsNotEmpty() templateId!: string; @IsString() @IsNotEmpty() slotIds!: string; }
export class UpdateTemplateDto { @IsString() @IsNotEmpty() name!: string; @IsArray() slots!: CaptureSlot[]; @IsBoolean() active!: boolean; }
