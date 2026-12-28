import { Component } from '@angular/core';
import { UserStatsCardComponent } from '../../components/user-stats-card/user-stats-card.component';
import { PendingTasksWidgetComponent } from '../../components/pending-tasks-widget/pending-tasks-widget.component';
import { ActivitySummaryComponent } from '../../components/activity-summary/activity-summary.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    UserStatsCardComponent,
    PendingTasksWidgetComponent,
    ActivitySummaryComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {}
