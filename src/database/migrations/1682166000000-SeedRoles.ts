import { MigrationInterface, QueryRunner } from 'typeorm';
import { RolesType } from '../../shared/enums/roles.enum';

export class SeedRoles1682166000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Insert ADMIN role
    await queryRunner.query(`
      INSERT INTO roles (id, name)
      VALUES (${RolesType.ADMIN}, 'admin')
      ON CONFLICT (id) DO NOTHING;
    `);

    // Insert USER role
    await queryRunner.query(`
      INSERT INTO roles (id, name)
      VALUES (${RolesType.USER}, 'user')
      ON CONFLICT (id) DO NOTHING;
    `);

    // Insert TEACHER role
    await queryRunner.query(`
      INSERT INTO roles (id, name)
      VALUES (${RolesType.TEACHER}, 'teacher')
      ON CONFLICT (id) DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM roles WHERE id IN (${RolesType.ADMIN}, ${RolesType.USER}, ${RolesType.TEACHER})`,
    );
  }
}
