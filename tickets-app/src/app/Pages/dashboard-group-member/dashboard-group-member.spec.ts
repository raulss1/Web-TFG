import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardGroupMember } from './dashboard-group-member';

describe('DashboardGroupMember', () => {
  let component: DashboardGroupMember;
  let fixture: ComponentFixture<DashboardGroupMember>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardGroupMember]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardGroupMember);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
