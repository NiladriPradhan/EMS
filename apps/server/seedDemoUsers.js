import 'dotenv/config';
import mongoose from 'mongoose';
import dns from 'dns';
import Role from './models/Role.js';
import User from './models/User.js';
import Employee from './models/Employee.js';

const adminHrPermissions = [
  'dashboard.view',
  'employee.view', 'employee.create', 'employee.update', 'employee.delete',
  'department.view', 'department.create', 'department.update', 'department.delete',
  'designation.view', 'designation.create', 'designation.update', 'designation.delete',
  'attendance.view', 'attendance.create', 'attendance.update', 'attendance.delete',
  'leave.view', 'leave.create', 'leave.update', 'leave.delete', 'leave.approve',
  'salary_structure.view', 'salary_structure.create', 'salary_structure.update', 'salary_structure.delete',
  'payroll.view', 'payroll.create', 'payroll.update', 'payroll.delete',
  'payslip.view', 'payslip.create', 'payslip.update', 'payslip.delete',
  'profile.view', 'profile.update'
];

const employeePermissions = [
  'dashboard.view',
  'employee.view',
  'attendance.view', 'attendance.create',
  'leave.view', 'leave.create', 'leave.delete',
  'salary_structure.view',
  'payslip.view',
  'profile.view', 'profile.update'
];

const demoUsers = [
  {
    role_name: 'Admin',
    username: 'admin_demo',
    email: 'admin.demo@ems.com',
    password: 'Admin@123',
    first_name: 'Demo',
    last_name: 'Admin'
  },
  {
    role_name: 'HR',
    username: 'hr_demo',
    email: 'hr.demo@ems.com',
    password: 'HR@123',
    first_name: 'Demo',
    last_name: 'HR'
  },
  {
    role_name: 'Employee',
    username: 'employee_demo',
    email: 'employee.demo@ems.com',
    password: 'Employee@123',
    first_name: 'Demo',
    last_name: 'Employee'
  }
];

const seed = async () => {
  try {
    dns.setServers(['1.1.1.1', '8.8.8.8']);
    await mongoose.connect(process.env.MONGODB_URI);

    const rolePermissions = {
      Admin: adminHrPermissions,
      HR: adminHrPermissions,
      Employee: employeePermissions
    };

    for (const demo of demoUsers) {
      let role = await Role.findOne({ role_name: demo.role_name });
      if (!role) {
        role = await Role.create({
          role_name: demo.role_name,
          permissions: rolePermissions[demo.role_name]
        });
        console.log(`Created role: ${demo.role_name}`);
      } else {
        role.permissions = rolePermissions[demo.role_name];
        await role.save();
      }

      let user = await User.findOne({ email: demo.email });
      if (!user) {
        user = await User.create({
          username: demo.username,
          email: demo.email,
          password: demo.password,
          role_id: role._id,
          status: 'Active'
        });
        console.log(`Created demo user: ${demo.email}`);
      } else {
        const passwordMatches = await user.comparePassword(demo.password);
        user.username = demo.username;
        user.role_id = role._id;
        user.status = 'Active';
        if (!passwordMatches) user.password = demo.password;
        await user.save();
        console.log(`Updated demo user: ${demo.email}`);
      }

      const employee = await Employee.findOne({ user_id: user._id });
      if (!employee) {
        await Employee.create({
          user_id: user._id,
          first_name: demo.first_name,
          last_name: demo.last_name
        });
      }
    }

    console.log('Demo users seeded successfully.');
  } catch (error) {
    console.error('Failed to seed demo users:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
