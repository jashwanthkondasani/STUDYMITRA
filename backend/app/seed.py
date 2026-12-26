from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from backend.app.models.note import Folder, Note
from backend.app.models.task import Task, Subtask
from backend.app.models.dsa import DSAProblem
from backend.app.models.calendar import CalendarEvent

def utc_now():
    return datetime.now(timezone.utc)

LEETCODE_SHEET_PROBLEMS = [
    # ==========================
    # 0. BASIC PROBLEMS (FROM SCRATCH)
    # ==========================
    {
        "title": "Fizz Buzz",
        "topic": "Basic Problems",
        "subtopic": "Loops & Modulo",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/fizz-buzz/",
        "companies": "Amazon, Microsoft, Bloomberg",
        "hints": "💡 Hint 1: Check divisibility by 15 (both 3 and 5) before checking 3 or 5 individually.\n💡 Hint 2: Append str(i) when neither condition holds.",
        "solution_approach": "Iterate i from 1 to n. If i % 15 == 0 append 'FizzBuzz', elif i % 3 == 0 append 'Fizz', elif i % 5 == 0 append 'Buzz', else append str(i).",
        "code_snippet": """def fizzBuzz(n: int) -> list[str]:
    res = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            res.append("FizzBuzz")
        elif i % 3 == 0:
            res.append("Fizz")
        elif i % 5 == 0:
            res.append("Buzz")
        else:
            res.append(str(i))
    return res""",
        "time_complexity": "O(N)",
        "space_complexity": "O(N)",
        "status": "not_started",
        "confidence_level": 4,
        "attempts_count": 0,
    },
    {
        "title": "Palindrome Number",
        "topic": "Basic Problems",
        "subtopic": "Digit Extraction",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/palindrome-number/",
        "companies": "Amazon, Apple, Bloomberg",
        "hints": "💡 Hint 1: Negative numbers can never be palindromes.\n💡 Hint 2: Reverse the second half of the digits using % 10 and // 10 without converting to a string.",
        "solution_approach": "If x < 0 or (x % 10 == 0 and x != 0), return False. Reverse digits into `rev` while x > rev, then compare x == rev or x == rev // 10.",
        "code_snippet": """def isPalindrome(x: int) -> bool:
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    rev = 0
    while x > rev:
        rev = rev * 10 + x % 10
        x //= 10
    return x == rev or x == rev // 10""",
        "time_complexity": "O(log10 N)",
        "space_complexity": "O(1)",
        "status": "not_started",
        "confidence_level": 4,
        "attempts_count": 0,
    },
    {
        "title": "Reverse Integer",
        "topic": "Basic Problems",
        "subtopic": "Math & Overflow Check",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/reverse-integer/",
        "companies": "Amazon, Google, Apple",
        "hints": "💡 Hint 1: Extract the last digit using x % 10 and shift using x // 10.\n💡 Hint 2: Check 32-bit signed integer bounds [-2^31, 2^31 - 1].",
        "solution_approach": "Store sign, work on abs(x), build reversed integer digit by digit, restore sign, and return 0 if outside 32-bit signed range.",
        "code_snippet": """def reverse(x: int) -> int:
    sign = -1 if x < 0 else 1
    x = abs(x)
    rev = 0
    while x:
        rev = rev * 10 + x % 10
        x //= 10
    rev *= sign
    return rev if -2**31 <= rev <= 2**31 - 1 else 0""",
        "time_complexity": "O(log10 N)",
        "space_complexity": "O(1)",
        "status": "not_started",
        "confidence_level": 3,
        "attempts_count": 0,
    },
    {
        "title": "Fibonacci Number",
        "topic": "Basic Problems",
        "subtopic": "Iterative DP / Sequence",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/fibonacci-number/",
        "companies": "Amazon, Microsoft, Adobe",
        "hints": "💡 Hint 1: Base cases: F(0) = 0, F(1) = 1.\n💡 Hint 2: Keep just two variables a, b and update iteratively in O(1) space.",
        "solution_approach": "If n <= 1 return n. Initialize a, b = 0, 1 and loop n - 1 times setting a, b = b, a + b.",
        "code_snippet": """def fib(n: int) -> int:
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "not_started",
        "confidence_level": 5,
        "attempts_count": 0,
    },
    {
        "title": "Power of Two",
        "topic": "Basic Problems",
        "subtopic": "Bit Manipulation",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/power-of-two/",
        "companies": "Google, Apple, Adobe",
        "hints": "💡 Hint 1: A power of two in binary has exactly one set bit (e.g. 8 = 1000).\n💡 Hint 2: n & (n - 1) clears the lowest set bit.",
        "solution_approach": "Check n > 0 and (n & (n - 1)) == 0.",
        "code_snippet": """def isPowerOfTwo(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0""",
        "time_complexity": "O(1)",
        "space_complexity": "O(1)",
        "status": "not_started",
        "confidence_level": 4,
        "attempts_count": 0,
    },
    {
        "title": "Count Primes",
        "topic": "Basic Problems",
        "subtopic": "Sieve of Eratosthenes",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/count-primes/",
        "companies": "Amazon, Microsoft, Apple",
        "hints": "💡 Hint 1: Checking every number up to n with trial division is too slow.\n💡 Hint 2: Mark multiples of each prime p starting from p * p up to sqrt(n).",
        "solution_approach": "Use a boolean array `is_prime` of size n initialized to True. Set 0 and 1 to False. For i from 2 to int(n**0.5), mark multiples starting from i*i as False.",
        "code_snippet": """def countPrimes(n: int) -> int:
    if n < 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    for i in range(2, int(n ** 0.5) + 1):
        if is_prime[i]:
            is_prime[i * i : n : i] = [False] * len(range(i * i, n, i))
    return sum(is_prime)""",
        "time_complexity": "O(N log log N)",
        "space_complexity": "O(N)",
        "status": "not_started",
        "confidence_level": 3,
        "attempts_count": 0,
    },

    # ==========================
    # 1. ARRAYS & TWO POINTERS
    # ==========================
    {
        "title": "Two Sum",
        "topic": "Arrays & Two Pointers",
        "subtopic": "Hash Map Complement",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/two-sum/",
        "companies": "Amazon, Google, Meta, Apple, Microsoft, Bloomberg",
        "hints": "💡 Hint 1: A brute-force search checks every pair in O(N^2) time. Can we store seen numbers in a hash map for O(1) lookup?\n💡 Hint 2: As you iterate through nums, check if (target - num) already exists in your map. If so, return their indices.",
        "solution_approach": "Use a hash map storing value -> index. For each number x at index i, check if (target - x) is in the map. If yes, return [seen[target - x], i]. Otherwise, store seen[x] = i. This gives an optimal single-pass solution.",
        "code_snippet": """def twoSum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []""",
        "time_complexity": "O(N)",
        "space_complexity": "O(N)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 2,
    },
    {
        "title": "Two Sum II - Input Array Is Sorted",
        "topic": "Arrays & Two Pointers",
        "subtopic": "Opposite Direction Pointers",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
        "companies": "Amazon, Bloomberg, Microsoft",
        "hints": "💡 Hint 1: Because the array is sorted, numbers[left] + numbers[right] gives a monotonic response.\n💡 Hint 2: If the sum is less than target, move left pointer right. If greater, move right pointer left.",
        "solution_approach": "Initialize left=0, right=len-1. Calculate curr = numbers[left] + numbers[right]. If curr == target, return 1-based indices [left+1, right+1]. If curr < target, left += 1. If curr > target, right -= 1.",
        "code_snippet": """def twoSum(numbers: list[int], target: int) -> list[int]:
    left, right = 0, len(numbers) - 1
    while left < right:
        curr = numbers[left] + numbers[right]
        if curr == target:
            return [left + 1, right + 1]
        elif curr < target:
            left += 1
        else:
            right -= 1
    return []""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 4,
        "attempts_count": 1,
    },
    {
        "title": "3Sum",
        "topic": "Arrays & Two Pointers",
        "subtopic": "Sort & Two Pointers",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/3sum/",
        "companies": "Meta, Amazon, Microsoft, Apple, Google",
        "hints": "💡 Hint 1: Sort the array first so duplicates can be skipped and two-pointer contraction applies.\n💡 Hint 2: Fix the first element nums[i]. Then search for pair summing to -nums[i] using two pointers in nums[i+1:].",
        "solution_approach": "Sort array in O(N log N). Loop i from 0 to N-2. If i > 0 and nums[i] == nums[i-1], skip to avoid duplicate triplets. For the remaining part, use left=i+1, right=N-1 to find pairs summing to -nums[i]. Skip duplicates whenever a valid triplet is found.",
        "code_snippet": """def threeSum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s == 0:
                res.append([nums[i], nums[l], nums[r]])
                while l < r and nums[l] == nums[l + 1]: l += 1
                while l < r and nums[r] == nums[r - 1]: r -= 1
                l += 1; r -= 1
            elif s < 0:
                l += 1
            else:
                r -= 1
    return res""",
        "time_complexity": "O(N^2)",
        "space_complexity": "O(1) auxiliary",
        "status": "attempted",
        "confidence_level": 3,
        "attempts_count": 3,
    },
    {
        "title": "Move Zeroes",
        "topic": "Arrays & Two Pointers",
        "subtopic": "Fast & Slow Pointers",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/move-zeroes/",
        "companies": "Meta, Microsoft, Apple, Amazon",
        "hints": "💡 Hint 1: Maintain a pointer `insert_pos` tracking the index for the next non-zero number.\n💡 Hint 2: Iterate through the array; when nums[i] != 0, swap nums[insert_pos] and nums[i] and advance insert_pos.",
        "solution_approach": "In-place two-pointer technique. `insert_pos` stays at the earliest zero while pointer `i` scans ahead for non-zero elements to swap into position.",
        "code_snippet": """def moveZeroes(nums: list[int]) -> None:
    insert_pos = 0
    for i in range(len(nums)):
        if nums[i] != 0:
            nums[insert_pos], nums[i] = nums[i], nums[insert_pos]
            insert_pos += 1""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Container With Most Water",
        "topic": "Arrays & Two Pointers",
        "subtopic": "Greedy Two Pointers",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/container-with-most-water/",
        "companies": "Amazon, Google, Meta, Goldman Sachs",
        "hints": "💡 Hint 1: Area is (right - left) * min(height[left], height[right]).\n💡 Hint 2: Moving the taller line inward can never increase area because width decreases and height is bounded by the shorter line. So always move the shorter line inward.",
        "solution_approach": "Start two pointers at 0 and N-1. Calculate current area, update max_area. Move the pointer with the smaller height inward to search for potentially taller walls.",
        "code_snippet": """def maxArea(height: list[int]) -> int:
    left, right = 0, len(height) - 1
    max_water = 0
    while left < right:
        w = right - left
        h = min(height[left], height[right])
        max_water = max(max_water, w * h)
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return max_water""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 4,
        "attempts_count": 2,
    },
    {
        "title": "Sort Colors (Dutch National Flag)",
        "topic": "Arrays & Two Pointers",
        "subtopic": "3-Way Partitioning",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/sort-colors/",
        "companies": "Microsoft, Amazon, Adobe",
        "hints": "💡 Hint 1: Count of 0, 1, 2 works in two passes, but can you do it in one pass using 3 pointers?\n💡 Hint 2: Use low for 0s boundary, mid for current element, high for 2s boundary.",
        "solution_approach": "Dutch National Flag algorithm: low=0, mid=0, high=N-1. If nums[mid] == 0: swap(low, mid), low++, mid++. If nums[mid] == 1: mid++. If nums[mid] == 2: swap(mid, high), high--.",
        "code_snippet": """def sortColors(nums: list[int]) -> None:
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1; mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "needs_revision",
        "confidence_level": 3,
        "attempts_count": 2,
    },

    # ==========================
    # 2. HASHING & FREQUENCY MAPS
    # ==========================
    {
        "title": "Contains Duplicate",
        "topic": "Hashing & Frequency Maps",
        "subtopic": "Hash Set Lookup",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/contains-duplicate/",
        "companies": "Amazon, Apple, Microsoft",
        "hints": "💡 Hint 1: Use a hash set to track seen numbers in O(1) average lookup.\n💡 Hint 2: If an element is already in the set, a duplicate exists.",
        "solution_approach": "Iterate through nums. For each number, if it is in seen set return True. Otherwise add it. Return False at end.",
        "code_snippet": """def containsDuplicate(nums: list[int]) -> bool:
    seen = set()
    for n in nums:
        if n in seen:
            return True
        seen.add(n)
    return False""",
        "time_complexity": "O(N)",
        "space_complexity": "O(N)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Valid Anagram",
        "topic": "Hashing & Frequency Maps",
        "subtopic": "Frequency Counter",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/valid-anagram/",
        "companies": "Uber, Google, Bloomberg",
        "hints": "💡 Hint 1: Anagrams contain the exact same count of each character.\n💡 Hint 2: Check length equality first; then use collections.Counter or fixed array of size 26.",
        "solution_approach": "Check len(s) == len(t). Count character occurrences of s and compare with t.",
        "code_snippet": """from collections import Counter
def isAnagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    return Counter(s) == Counter(t)""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1) (26 characters)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Group Anagrams",
        "topic": "Hashing & Frequency Maps",
        "subtopic": "Categorize by Sorted Key",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/group-anagrams/",
        "companies": "Amazon, Meta, Microsoft, Apple",
        "hints": "💡 Hint 1: Anagram strings share the same sorted version.\n💡 Hint 2: Use the sorted string as a dictionary key mapping to a list of original words.",
        "solution_approach": "Create a defaultdict(list). For each word s, sort its characters tuple(sorted(s)) to form the key. Append word to map[key]. Return list(map.values()).",
        "code_snippet": """from collections import defaultdict
def groupAnagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for s in strs:
        key = ''.join(sorted(s))
        groups[key].append(s)
    return list(groups.values())""",
        "time_complexity": "O(N * K log K)",
        "space_complexity": "O(N * K)",
        "status": "solved",
        "confidence_level": 4,
        "attempts_count": 2,
    },
    {
        "title": "Subarray Sum Equals K",
        "topic": "Hashing & Frequency Maps",
        "subtopic": "Prefix Sum + Hash Map",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/subarray-sum-equals-k/",
        "companies": "Meta, Google, Microsoft, Amazon",
        "hints": "💡 Hint 1: Running sum: sum(i, j) = prefix_sum[j] - prefix_sum[i-1].\n💡 Hint 2: We want prefix_sum[j] - prefix_sum[i-1] = k, which means prefix_sum[i-1] = prefix_sum[j] - k. Use a hash map storing counts of seen prefix sums.",
        "solution_approach": "Maintain running sum and a hash map {prefix_sum: frequency} initialized with {0: 1}. At each element, if (curr_sum - k) exists in map, add its frequency to total count. Increment map[curr_sum].",
        "code_snippet": """def subarraySum(nums: list[int], k: int) -> int:
    count = 0
    curr_sum = 0
    prefix_counts = {0: 1}
    for n in nums:
        curr_sum += n
        if (curr_sum - k) in prefix_counts:
            count += prefix_counts[curr_sum - k]
        prefix_counts[curr_sum] = prefix_counts.get(curr_sum, 0) + 1
    return count""",
        "time_complexity": "O(N)",
        "space_complexity": "O(N)",
        "status": "needs_revision",
        "confidence_level": 2,
        "attempts_count": 2,
    },
    {
        "title": "Longest Consecutive Sequence",
        "topic": "Hashing & Frequency Maps",
        "subtopic": "Set Sequence Detection",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/longest-consecutive-sequence/",
        "companies": "Google, Amazon, Microsoft, Spotify",
        "hints": "💡 Hint 1: To achieve O(N) linear time, sorting is not allowed.\n💡 Hint 2: Only begin expanding a sequence from a number `n` if `n - 1` is NOT present in the set (i.e., `n` is the start of a streak).",
        "solution_approach": "Convert array to set. Iterate through elements. If (n - 1) not in set, loop curr = n + 1, n + 2... to count length. Update longest streak.",
        "code_snippet": """def longestConsecutive(nums: list[int]) -> int:
    num_set = set(nums)
    longest = 0
    for n in num_set:
        if (n - 1) not in num_set:
            curr = n
            streak = 1
            while (curr + 1) in num_set:
                curr += 1
                streak += 1
            longest = max(longest, streak)
    return longest""",
        "time_complexity": "O(N)",
        "space_complexity": "O(N)",
        "status": "attempted",
        "confidence_level": 3,
        "attempts_count": 2,
    },

    # ==========================
    # 3. BINARY SEARCH & SORTING
    # ==========================
    {
        "title": "Binary Search",
        "topic": "Binary Search & Sorting",
        "subtopic": "Classic Search Space",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/binary-search/",
        "companies": "Microsoft, Apple, Google, Amazon",
        "hints": "💡 Hint 1: Calculate mid = low + (high - low) // 2.\n💡 Hint 2: Compare target with nums[mid]; halve the search interval each step.",
        "solution_approach": "Classic binary search. Maintain low and high boundaries. If nums[mid] == target return mid; if nums[mid] < target search right half (low = mid + 1), else search left half (high = mid - 1).",
        "code_snippet": """def search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1""",
        "time_complexity": "O(log N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Search in Rotated Sorted Array",
        "topic": "Binary Search & Sorting",
        "subtopic": "Rotated Sub-intervals",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/search-in-rotated-sorted-array/",
        "companies": "Meta, Amazon, Microsoft, Google",
        "hints": "💡 Hint 1: At least one half of the rotated array is always strictly sorted.\n💡 Hint 2: Check if target falls in the sorted half; if so eliminate the other half.",
        "solution_approach": "Find mid. If nums[low] <= nums[mid], the left half is sorted. If target is between nums[low] and nums[mid], search left (high = mid - 1); otherwise search right. If right half is sorted, apply symmetric logic.",
        "code_snippet": """def searchRotated(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[low] <= nums[mid]:
            if nums[low] <= target < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if nums[mid] < target <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1""",
        "time_complexity": "O(log N)",
        "space_complexity": "O(1)",
        "status": "attempted",
        "confidence_level": 3,
        "attempts_count": 2,
    },
    {
        "title": "Find First and Last Position of Element in Sorted Array",
        "topic": "Binary Search & Sorting",
        "subtopic": "Lower & Upper Bound",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/",
        "companies": "Meta, Google, Amazon, Microsoft",
        "hints": "💡 Hint 1: Perform binary search twice.\n💡 Hint 2: When nums[mid] == target, save the index and continue searching left for first bound, or right for last bound.",
        "solution_approach": "Run helper binary search with boolean `find_first`. When nums[mid] == target, record index and continue narrowing search space.",
        "code_snippet": """def searchRange(nums: list[int], target: int) -> list[int]:
    def findBound(is_first):
        low, high = 0, len(nums) - 1
        bound = -1
        while low <= high:
            mid = (low + high) // 2
            if nums[mid] == target:
                bound = mid
                if is_first: high = mid - 1
                else: low = mid + 1
            elif nums[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return bound
    return [findBound(True), findBound(False)]""",
        "time_complexity": "O(log N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 4,
        "attempts_count": 2,
    },
    {
        "title": "Koko Eating Bananas (BS on Answer)",
        "topic": "Binary Search & Sorting",
        "subtopic": "Monotonic Predicate",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/koko-eating-bananas/",
        "companies": "Google, Amazon, Airbnb",
        "hints": "💡 Hint 1: Minimum eating speed is 1, maximum eating speed is max(piles).\n💡 Hint 2: If speed k allows finishing within h hours, can a slower speed also work? Search space [1, max(piles)].",
        "solution_approach": "Binary search on speed k in range [1, max(piles)]. Sum ceil(p / k) across all piles. If total_hours <= h, k is feasible; record k and try smaller (high = mid - 1).",
        "code_snippet": """import math
def minEatingSpeed(piles: list[int], h: int) -> int:
    low, high = 1, max(piles)
    ans = high
    while low <= high:
        mid = (low + high) // 2
        hours = sum(math.ceil(p / mid) for p in piles)
        if hours <= h:
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans""",
        "time_complexity": "O(N log(max(P)))",
        "space_complexity": "O(1)",
        "status": "needs_revision",
        "confidence_level": 3,
        "attempts_count": 2,
    },
    {
        "title": "Merge Intervals",
        "topic": "Binary Search & Sorting",
        "subtopic": "Interval Sorting",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/merge-intervals/",
        "companies": "Meta, Google, Amazon, Microsoft, Bloomberg",
        "hints": "💡 Hint 1: Sort intervals by start time.\n💡 Hint 2: If the current interval starts before the last merged interval ends, combine them by updating the end time.",
        "solution_approach": "Sort intervals by start coordinate. Iterate through intervals. If merged is empty or current start > merged[-1][1], append current interval. Otherwise merged[-1][1] = max(merged[-1][1], interval[1]).",
        "code_snippet": """def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = []
    for interval in intervals:
        if not merged or merged[-1][1] < interval[0]:
            merged.append(interval)
        else:
            merged[-1][1] = max(merged[-1][1], interval[1])
    return merged""",
        "time_complexity": "O(N log N)",
        "space_complexity": "O(N)",
        "status": "solved",
        "confidence_level": 4,
        "attempts_count": 1,
    },

    # ==========================
    # 4. STRINGS
    # ==========================
    {
        "title": "Valid Palindrome",
        "topic": "Strings",
        "subtopic": "Two Pointers on String",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/valid-palindrome/",
        "companies": "Meta, Microsoft, Spotify",
        "hints": "💡 Hint 1: Use .isalnum() to skip punctuation and spaces.\n💡 Hint 2: Compare characters from both ends moving inward in lowercase.",
        "solution_approach": "Two pointers left=0, right=len-1. Skip non-alphanumeric chars. If lowercase chars do not match, return False.",
        "code_snippet": """def isPalindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum(): l += 1
        while l < r and not s[r].isalnum(): r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1; r -= 1
    return True""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Longest Substring Without Repeating Characters",
        "topic": "Strings",
        "subtopic": "Dynamic Sliding Window",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
        "companies": "Amazon, Meta, Google, Apple, Bloomberg",
        "hints": "💡 Hint 1: Maintain a sliding window [left, right] of unique characters.\n💡 Hint 2: Store character's last seen index to jump `left` pointer directly without incremental shrinking.",
        "solution_approach": "Sliding window using a hash map storing char -> index. For each char at index right, if char was seen and its index >= left, update left = char_index[ch] + 1. Calculate max length (right - left + 1).",
        "code_snippet": """def lengthOfLongestSubstring(s: str) -> int:
    char_index = {}
    left = 0
    max_len = 0
    for right, ch in enumerate(s):
        if ch in char_index and char_index[ch] >= left:
            left = char_index[ch] + 1
        char_index[ch] = right
        max_len = max(max_len, right - left + 1)
    return max_len""",
        "time_complexity": "O(N)",
        "space_complexity": "O(min(N, M))",
        "status": "solved",
        "confidence_level": 4,
        "attempts_count": 2,
    },
    {
        "title": "Valid Parentheses",
        "topic": "Strings",
        "subtopic": "Stack Matching",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/valid-parentheses/",
        "companies": "Meta, Google, Amazon, Bloomberg",
        "hints": "💡 Hint 1: A LIFO stack is ideal for nested matching structures.\n💡 Hint 2: When encountering a closing bracket, the stack must be non-empty and top element must match.",
        "solution_approach": "Push open brackets onto stack. For closing brackets, check if stack is non-empty and pop matches bracket. Return True if stack is empty at end.",
        "code_snippet": """def isValid(s: str) -> bool:
    mapping = {')': '(', '}': '{', ']': '['}
    stack = []
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    return not stack""",
        "time_complexity": "O(N)",
        "space_complexity": "O(N)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Longest Palindromic Substring",
        "topic": "Strings",
        "subtopic": "Expand Around Center",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/longest-palindromic-substring/",
        "companies": "Amazon, Microsoft, Cisco",
        "hints": "💡 Hint 1: Every palindrome expands symmetrically around its center.\n💡 Hint 2: Check 2N - 1 centers (odd length centers at index i, even length centers at i, i+1).",
        "solution_approach": "Iterate through all possible centers. Expand outward while s[left] == s[right]. Track the start and end coordinates of the longest palindrome discovered.",
        "code_snippet": """def longestPalindrome(s: str) -> str:
    res = ""
    def expand(l, r):
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1; r += 1
        return s[l + 1:r]
    for i in range(len(s)):
        p1 = expand(i, i)
        p2 = expand(i, i + 1)
        if len(p1) > len(res): res = p1
        if len(p2) > len(res): res = p2
    return res""",
        "time_complexity": "O(N^2)",
        "space_complexity": "O(1)",
        "status": "not_started",
        "confidence_level": 2,
        "attempts_count": 0,
    },

    # ==========================
    # 5. LINKED LISTS
    # ==========================
    {
        "title": "Reverse Linked List",
        "topic": "Linked Lists",
        "subtopic": "Pointer Reversal",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/reverse-linked-list/",
        "companies": "Amazon, Microsoft, Google, Apple",
        "hints": "💡 Hint 1: Keep track of prev, curr, and next_node.\n💡 Hint 2: Before redirecting curr.next to prev, save curr.next.",
        "solution_approach": "Iterative reversal: prev = None, curr = head. Inside loop, save nxt = curr.next, point curr.next = prev, advance prev = curr, curr = nxt. Return prev as new head.",
        "code_snippet": """def reverseList(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Middle of the Linked List",
        "topic": "Linked Lists",
        "subtopic": "Fast & Slow Pointers",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/middle-of-the-linked-list/",
        "companies": "Adobe, Qualcomm, Amazon",
        "hints": "💡 Hint 1: Slow pointer moves 1 step; fast pointer moves 2 steps.\n💡 Hint 2: When fast reaches the tail, slow lands exactly at the middle node.",
        "solution_approach": "Initialize slow = fast = head. While fast and fast.next: slow = slow.next, fast = fast.next.next. Return slow.",
        "code_snippet": """def middleNode(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Linked List Cycle",
        "topic": "Linked Lists",
        "subtopic": "Floyd's Tortoise and Hare",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/linked-list-cycle/",
        "companies": "Microsoft, Amazon, Cisco",
        "hints": "💡 Hint 1: If there is a loop, a fast pointer will eventually catch up with a slow pointer.\n💡 Hint 2: If fast reaches None, no cycle exists.",
        "solution_approach": "Slow pointer moves 1 step, fast pointer moves 2 steps. If slow == fast at any point, return True. If fast reaches end, return False.",
        "code_snippet": """def hasCycle(head) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return True
    return False""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Merge Two Sorted Lists",
        "topic": "Linked Lists",
        "subtopic": "Two-way Pointer Merge",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/merge-two-sorted-lists/",
        "companies": "Amazon, Apple, Microsoft",
        "hints": "💡 Hint 1: Create a dummy head node to avoid null head checks.\n💡 Hint 2: Compare list1.val and list2.val and attach smaller node to tail.",
        "solution_approach": "Dummy node with tail pointer. While both lists exist, attach smaller node. When one list runs out, attach the remainder of the other list.",
        "code_snippet": """def mergeTwoLists(list1, list2):
    dummy = ListNode()
    tail = dummy
    while list1 and list2:
        if list1.val < list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next""",
        "time_complexity": "O(N + M)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Remove Nth Node From End of List",
        "topic": "Linked Lists",
        "subtopic": "Two Pointers Gap",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
        "companies": "Amazon, Meta, Apple",
        "hints": "💡 Hint 1: Advance fast pointer n + 1 steps ahead of slow pointer.\n💡 Hint 2: Move both pointers until fast is None. Slow will be pointing right before the node to remove.",
        "solution_approach": "Use dummy node pointing to head. Advance fast pointer n + 1 steps. Advance both pointers one node at a time until fast reaches None. Set slow.next = slow.next.next.",
        "code_snippet": """def removeNthFromEnd(head, n: int):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n + 1):
        fast = fast.next
    while fast:
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next
    return dummy.next""",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "status": "not_started",
        "confidence_level": 2,
        "attempts_count": 0,
    },

    # ==========================
    # 6. TREES & BST
    # ==========================
    {
        "title": "Maximum Depth of Binary Tree",
        "topic": "Trees & BST",
        "subtopic": "DFS Tree Height",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
        "companies": "LinkedIn, Amazon, Microsoft",
        "hints": "💡 Hint 1: Recursive base case: empty tree has depth 0.\n💡 Hint 2: Depth of node is 1 + max(depth(left), depth(right)).",
        "solution_approach": "Depth-first recursive calculation. If not root, return 0. Return 1 + max(maxDepth(root.left), maxDepth(root.right)).",
        "code_snippet": """def maxDepth(root) -> int:
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))""",
        "time_complexity": "O(N)",
        "space_complexity": "O(H)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Invert Binary Tree",
        "topic": "Trees & BST",
        "subtopic": "Tree Inversion",
        "difficulty": "Easy",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/invert-binary-tree/",
        "companies": "Google, Amazon, Microsoft",
        "hints": "💡 Hint 1: Swap root.left and root.right.\n💡 Hint 2: Recurse on inverted subtrees.",
        "solution_approach": "Recursively swap left and right child pointers for each node.",
        "code_snippet": """def invertTree(root):
    if not root:
        return None
    root.left, root.right = invertTree(root.right), invertTree(root.left)
    return root""",
        "time_complexity": "O(N)",
        "space_complexity": "O(H)",
        "status": "solved",
        "confidence_level": 5,
        "attempts_count": 1,
    },
    {
        "title": "Lowest Common Ancestor of a BST",
        "topic": "Trees & BST",
        "subtopic": "BST Property Splitting",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
        "companies": "Amazon, Microsoft, Meta",
        "hints": "💡 Hint 1: In a BST, values in left subtree are smaller, values in right are larger.\n💡 Hint 2: If both p and q are strictly less than root, go left. If both greater, go right. The first node where they diverge is the LCA.",
        "solution_approach": "Traverse from root. If both target values < curr.val, curr = curr.left. If both > curr.val, curr = curr.right. Otherwise curr is the split point / LCA.",
        "code_snippet": """def lowestCommonAncestor(root, p, q):
    curr = root
    while curr:
        if p.val < curr.val and q.val < curr.val:
            curr = curr.left
        elif p.val > curr.val and q.val > curr.val:
            curr = curr.right
        else:
            return curr""",
        "time_complexity": "O(H)",
        "space_complexity": "O(1)",
        "status": "solved",
        "confidence_level": 4,
        "attempts_count": 1,
    },
    {
        "title": "Validate Binary Search Tree",
        "topic": "Trees & BST",
        "subtopic": "Bounded Range DFS",
        "difficulty": "Medium",
        "platform": "LeetCode",
        "problem_url": "https://leetcode.com/problems/validate-binary-search-tree/",
        "companies": "Amazon, Microsoft, Bloomberg",
        "hints": "💡 Hint 1: It is not sufficient that root.left < root < root.right; all nodes in left must be < root.\n💡 Hint 2: Pass down valid range (low, high) during recursion.",
        "solution_approach": "DFS passing permissible value range (low, high). For left child, range becomes (low, node.val). For right child, range becomes (node.val, high).",
        "code_snippet": """def isValidBST(root) -> bool:
    def validate(node, low=-float('inf'), high=float('inf')):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return validate(node.left, low, node.val) and validate(node.right, node.val, high)
    return validate(root)""",
        "time_complexity": "O(N)",
        "space_complexity": "O(H)",
        "status": "not_started",
        "confidence_level": 2,
        "attempts_count": 0,
    },
]

def seed_database(db: Session):
    now = utc_now()

    # 1. Folders
    folders_data = [
        ("Personal", "#3b82f6", "user"),
        ("Study", "#10b981", "book"),
        ("Projects", "#8b5cf6", "folder"),
        ("Work", "#f59e0b", "briefcase"),
    ]
    folder_map = {}
    for name, col, icon in folders_data:
        existing = db.query(Folder).filter(Folder.name == name).first()
        if not existing:
            f = Folder(name=name, color=col, icon=icon)
            db.add(f)
            db.flush()
            folder_map[name] = f
        else:
            folder_map[name] = existing

    # 2. Notes matching Image 1
    if db.query(Note).filter(Note.title == "Python Basics").count() == 0:
        n_python = Note(
            title="Python Basics",
            content="""# Python Basics

## Key Concepts
- Variables
- Data Types
- Loops
- Functions
- Lists, Tuples, Dictionaries
- File Handling

```python
print("Hello, World!")

def greet(name: str) -> str:
    return f"Welcome back, {name}!"
```

### Related:
- DSA - Arrays
- Python Practice Problems
- Study Plan
""",
            folder_id=folder_map.get("Study", None).id if "Study" in folder_map else None,
            tags=["python", "notes", "basics"],
            is_pinned=True,
            is_favorite=True
        )

        n_ml = Note(
            title="Machine Learning Concepts",
            content="""# Machine Learning Concepts

## Core Topics
- Supervised vs Unsupervised Learning
- Gradient Descent Optimization
- Feature Engineering & Scaling
- Cross-Validation Techniques
- Regularization (L1 / L2)
""",
            folder_id=folder_map.get("Study", None).id if "Study" in folder_map else None,
            tags=["study", "ml", "notes"],
            is_pinned=True,
            is_favorite=True
        )

        n_dsa = Note(
            title="DSA - Arrays & Two Pointers",
            content="""# DSA - Arrays & Two Pointers Guide

### Essential Patterns
1. **Opposite Direction Pointers**: Two Sum II, 3Sum, Container With Most Water
2. **Fast & Slow Pointers**: Move Zeroes, Linked List Cycle
3. **Sliding Window**: Longest Substring Without Repeating Characters
4. **Prefix Sum**: Subarray Sum Equals K
""",
            folder_id=folder_map.get("Study", None).id if "Study" in folder_map else None,
            tags=["dsa", "arrays", "twopointers"],
            is_pinned=True,
            is_favorite=True
        )

        n_sys = Note(
            title="System Design Notes",
            content="""# System Design Fundamentals

- Horizontal vs Vertical Scaling
- Load Balancers (L4 vs L7)
- Caching Strategies (Cache-Aside, Write-Back)
- Database Sharding & Replication
""",
            folder_id=folder_map.get("Projects", None).id if "Projects" in folder_map else None,
            tags=["system-design", "backend"],
            is_pinned=False,
            is_favorite=True
        )

        n_interview = Note(
            title="Interview Questions",
            content="""# Top Tech Interview Questions

- What is the difference between TCP and UDP?
- Explain how Python GIL and Garbage Collection works.
- How do you optimize slow database queries?
- Design a rate limiter using Token Bucket.
""",
            folder_id=folder_map.get("Personal", None).id if "Personal" in folder_map else None,
            tags=["interview", "prep"],
            is_pinned=False,
            is_favorite=False
        )

        n_react = Note(
            title="React Development",
            content="""# Modern React 19 & TypeScript

- Server Actions & Optimistic UI
- Custom Hooks & State Composition
- Clean Component Design
""",
            folder_id=folder_map.get("Projects", None).id if "Projects" in folder_map else None,
            tags=["react", "frontend", "typescript"],
            is_pinned=False,
            is_favorite=False
        )

        db.add_all([n_python, n_ml, n_dsa, n_sys, n_interview, n_react])
        db.commit()

    # 3. Tasks matching Image 1
    if db.query(Task).count() == 0:
        t1 = Task(
            title="Solve 2 LeetCode problems",
            description="Focus on Two Sum and 3Sum to master Array Two-Pointers.",
            category="DSA",
            priority="urgent",
            status="in_progress",
            due_date=now.replace(hour=11, minute=0, second=0),
            estimated_minutes=45
        )

        t2 = Task(
            title="Complete ML video lecture",
            description="Neural networks backpropagation video + notes summary.",
            category="AI/ML",
            priority="medium",
            status="todo",
            due_date=now.replace(hour=16, minute=0, second=0),
            estimated_minutes=60
        )

        t3 = Task(
            title="Update project documentation",
            description="Update API docs and README architecture diagram.",
            category="Project",
            priority="medium",
            status="todo",
            due_date=now.replace(hour=20, minute=0, second=0),
            estimated_minutes=30
        )

        t4 = Task(
            title="Read system design notes",
            description="Review caching, replication, and database indexing.",
            category="Study",
            priority="low",
            status="todo",
            due_date=now + timedelta(days=1),
            estimated_minutes=40
        )

        t5 = Task(
            title="Prepare for interview",
            description="Mock behavioral and technical coding interview practice.",
            category="Placement",
            priority="high",
            status="todo",
            due_date=now + timedelta(days=1),
            estimated_minutes=90
        )

        t6 = Task(
            title="Workout",
            description="Cardio & strength training focus session.",
            category="Health",
            priority="low",
            status="todo",
            due_date=now + timedelta(days=1),
            estimated_minutes=45
        )

        db.add_all([t1, t2, t3, t4, t5, t6])
        db.commit()

        db.add_all([
            Subtask(task_id=t1.id, title="Solve Two Sum with HashMap", is_completed=True, order_index=0),
            Subtask(task_id=t1.id, title="Solve 3Sum with 2 Pointers", is_completed=False, order_index=1),
            Subtask(task_id=t2.id, title="Watch lecture at 1.5x speed", is_completed=True, order_index=0),
            Subtask(task_id=t2.id, title="Write summary flashcards", is_completed=False, order_index=1),
        ])
        db.commit()

    # 4. Calendar Events
    if db.query(CalendarEvent).count() == 0:
        today_date = now.date()
        c1 = CalendarEvent(
            title="DSA - Arrays (Practice)",
            description="Practice 2 array problems with two pointers.",
            event_type="dsa_practice",
            start_time=datetime.combine(today_date, datetime.min.time()).replace(hour=8, minute=0, tzinfo=timezone.utc),
            end_time=datetime.combine(today_date, datetime.min.time()).replace(hour=9, minute=0, tzinfo=timezone.utc),
            color="#3b82f6"
        )
        c2 = CalendarEvent(
            title="ML Course (Video + Notes)",
            description="Video lecture and note taking.",
            event_type="study_session",
            start_time=datetime.combine(today_date, datetime.min.time()).replace(hour=10, minute=0, tzinfo=timezone.utc),
            end_time=datetime.combine(today_date, datetime.min.time()).replace(hour=11, minute=0, tzinfo=timezone.utc),
            color="#06b6d4"
        )
        c3 = CalendarEvent(
            title="Break",
            description="Lunch and fresh air walk.",
            event_type="routine",
            start_time=datetime.combine(today_date, datetime.min.time()).replace(hour=12, minute=0, tzinfo=timezone.utc),
            end_time=datetime.combine(today_date, datetime.min.time()).replace(hour=12, minute=30, tzinfo=timezone.utc),
            color="#64748b"
        )
        c4 = CalendarEvent(
            title="Project Work",
            description="Feature development and testing.",
            event_type="study_session",
            start_time=datetime.combine(today_date, datetime.min.time()).replace(hour=14, minute=0, tzinfo=timezone.utc),
            end_time=datetime.combine(today_date, datetime.min.time()).replace(hour=15, minute=0, tzinfo=timezone.utc),
            color="#6366f1"
        )
        c5 = CalendarEvent(
            title="Revision - Trees",
            description="Revise BST and binary tree traversals.",
            event_type="revision",
            start_time=datetime.combine(today_date, datetime.min.time()).replace(hour=17, minute=0, tzinfo=timezone.utc),
            end_time=datetime.combine(today_date, datetime.min.time()).replace(hour=18, minute=0, tzinfo=timezone.utc),
            color="#a855f7"
        )
        db.add_all([c1, c2, c3, c4, c5])
        db.commit()

    # 5. Populate / Upsert Real Curated LeetCode DSA Problems
    for item in LEETCODE_SHEET_PROBLEMS:
        existing = db.query(DSAProblem).filter(DSAProblem.title == item["title"]).first()
        if not existing:
            p = DSAProblem(
                title=item["title"],
                topic=item["topic"],
                subtopic=item.get("subtopic"),
                difficulty=item["difficulty"],
                platform=item["platform"],
                problem_url=item["problem_url"],
                companies=item.get("companies"),
                hints=item.get("hints"),
                solution_approach=item.get("solution_approach"),
                code_snippet=item.get("code_snippet"),
                time_complexity=item.get("time_complexity"),
                space_complexity=item.get("space_complexity"),
                status=item.get("status", "not_started"),
                confidence_level=item.get("confidence_level", 3),
                attempts_count=item.get("attempts_count", 0),
                solved_at=now - timedelta(days=2) if item.get("status") == "solved" else None,
                next_revision_date=now + timedelta(days=1) if item.get("status") == "needs_revision" else None
            )
            db.add(p)
        else:
            # Update existing with rich fields
            existing.topic = item["topic"]
            existing.subtopic = item.get("subtopic")
            existing.difficulty = item["difficulty"]
            existing.problem_url = item["problem_url"]
            existing.companies = item.get("companies")
            existing.hints = item.get("hints")
            existing.solution_approach = item.get("solution_approach")
            existing.code_snippet = item.get("code_snippet")
            existing.time_complexity = item.get("time_complexity")
            existing.space_complexity = item.get("space_complexity")

    db.commit()
