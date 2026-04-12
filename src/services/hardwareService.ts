import { ComponentService } from './hardware/componentService';
import { SensorService } from './hardware/sensorService';
import { CategoryService } from './hardware/categoryService';
import { BrandService } from './hardware/brandService';
import { ProjectService } from './hardware/projectService';
import { MappingService } from './hardware/mappingService';
import { HardwareUtils } from './hardware/utils';

export const HardwareService = {
  // Subscriptions (Backward Compatibility)
  subscribeToProjectTemplates: ProjectService.subscribe,
  subscribeToComponents: ComponentService.subscribe,
  subscribeToSensors: SensorService.subscribe,
  subscribeToCategories: CategoryService.subscribe,
  subscribeToBrands: BrandService.subscribe,

  // Modular Services
  components: ComponentService,
  sensors: SensorService,
  categories: CategoryService,
  brands: BrandService,
  projects: ProjectService,
  mappings: MappingService,
  utils: HardwareUtils,

  // Direct access helpers
  getComponentBySlug: ComponentService.getBySlug,
  getSensorBySlug: SensorService.getBySlug,
  
  // AI Helpers
  saveAIComponentImage: ComponentService.saveAIImage,
  saveAISensorImage: SensorService.saveAIImage
};
