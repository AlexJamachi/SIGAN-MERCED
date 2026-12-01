import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SeedService } from './seed.service';

async function runCliSeed() {
  process.env.SKIP_AUTO_SEED = 'true';
  const app = await NestFactory.createApplicationContext(AppModule);
  const seeder = app.get(SeedService);
  await seeder.runSeed();
  await app.close();
}

runCliSeed()
  .then(() => {
    console.log('Seed CLI ejecutado correctamente.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Error ejecutando seed CLI:', err);
    process.exit(1);
  });
