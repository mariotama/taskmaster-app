import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../core/http/api.service';
import {
  Task,
  TaskCompletion,
  TaskType,
} from '../../../../shared/models/task.model';
import { TaskService } from '../../services/task.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss'],
})
export class TaskListComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private apiService = inject(ApiService);
  private taskService = inject(TaskService);

  tasks = signal<Task[]>([]);
  filteredTasks = signal<Task[]>([]);
  isLoading = signal(true);
  currentFilter = signal('all');

  completedTodayIds: number[] = [];

  filters = [
    { value: 'all', label: 'All' },
    { value: 'daily', label: 'Daily' },
    { value: 'missions', label: 'Missions' },
    { value: 'completed', label: 'Completed' },
  ];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['filter']) {
        this.applyFilter(params['filter']);
      }
    });
    this.loadTasks();
    this.fetchCompletedToday();
  }

  isDone(task: Task): boolean {
    return task.isCompleted || this.completedTodayIds.includes(task.id);
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.taskService.getAllTasks().subscribe({
      next: (data) => {
        this.tasks.set(data);
        this.applyFilter(this.currentFilter());
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading tasks', error);
        this.isLoading.set(false);
      },
    });
  }

  applyFilter(filter: string): void {
    this.currentFilter.set(filter);

    switch (filter) {
      case 'daily':
        this.filteredTasks.set(
          this.tasks().filter((task) => task.type === TaskType.DAILY)
        );
        break;
      case 'missions':
        this.filteredTasks.set(
          this.tasks().filter((task) => task.type === TaskType.MISSION)
        );
        break;
      case 'completed':
        this.filteredTasks.set(this.tasks().filter((task) => task.isCompleted));
        break;
      default:
        this.filteredTasks.set(this.tasks());
    }
  }

  deleteTask(id: number): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => {
          this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));
          this.applyFilter(this.currentFilter());
        },
        error: (error) => console.error('Error deleting task', error),
      });
    }
  }

  fetchCompletedToday(): void {
    this.apiService
      .get<{ completions: TaskCompletion[] }>('tasks/history/completions', {
        limit: 50, // Enough to cover the last 24 hours... can be adjusted or done better
      })
      .subscribe({
        next: (data) => {
          // The day changes at the user's midnight, not at midnight in UTC
          const today = new Date().toDateString();
          const completedToday = data.completions.filter(
            (completion) =>
              new Date(completion.completedAt).toDateString() === today
          );

          // Extract the task IDs from the completed tasks today
          this.completedTodayIds = completedToday.map(
            (completion) => completion.task.id
          );

          console.log('Tasks completed today:', this.completedTodayIds);
        },
        error: (error) => {
          console.error('Error loading today completions', error);
        },
      });
  }
}
