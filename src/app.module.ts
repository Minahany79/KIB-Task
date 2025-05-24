import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { SharedModule } from './shared/shared.module';
import { UsersModule } from './modules/users/users.module';
import { ContactUsModule } from './modules/contact-us/contact-us.module';
import { CategoriesModule } from './modules/categories/categories.module';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    SharedModule,
    ContactUsModule,
    CategoriesModule,
  ],
})
export class AppModule {}
