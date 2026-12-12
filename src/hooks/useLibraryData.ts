import { useState, useEffect, useCallback } from 'react';
import { libraryStore } from '../lib/store/libraryStore';
import { Book, Resource, BookRequest, BookingWindow, AvailabilityAlert, NotesRequest, NotificationItem } from '../types';

export function useLibraryData() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const handleStoreChange = () => {
      setTick((t) => t + 1);
    };
    libraryStore.addEventListener('change', handleStoreChange);
    return () => libraryStore.removeEventListener('change', handleStoreChange);
  }, []);

  const books = libraryStore.getBooks();
  const state = libraryStore.getState();

  const getBook = useCallback((id: string): Book | undefined => {
    return libraryStore.getBookById(id);
  }, []);

  const getResources = useCallback(
    (studentId?: string, isAdmin?: boolean): Resource[] => {
      return libraryStore.getResources(studentId, isAdmin);
    },
    []
  );

  const getStudentRequests = useCallback((studentId: string): BookRequest[] => {
    return libraryStore.getRequestsForStudent(studentId);
  }, []);

  const getBookBookingWindows = useCallback((bookId: string): BookingWindow[] => {
    return libraryStore.getBookBookingWindows(bookId);
  }, []);

  const getAllRequests = useCallback((): BookRequest[] => {
    return libraryStore.getAllRequests();
  }, []);

  const getStudentAlerts = useCallback(
    (studentId: string): (AvailabilityAlert & { book?: Book })[] => {
      return libraryStore.getAlertsForStudent(studentId);
    },
    []
  );

  const getStudentNotesRequests = useCallback((studentId: string): NotesRequest[] => {
    return libraryStore.getNotesRequestsForStudent(studentId);
  }, []);

  const getAllNotesRequests = useCallback((): NotesRequest[] => {
    return libraryStore.getAllNotesRequests();
  }, []);

  const getNotifications = useCallback((userId: string): NotificationItem[] => {
    return libraryStore.getNotificationsForUser(userId);
  }, []);

  return {
    books,
    state,
    getBook,
    getResources,
    getStudentRequests,
    getBookBookingWindows,
    getAllRequests,
    getStudentAlerts,
    getStudentNotesRequests,
    getAllNotesRequests,
    getNotifications,
    store: libraryStore,
  };
}
