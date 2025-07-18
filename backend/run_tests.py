#!/usr/bin/env python3
"""
测试运行脚本
"""
import subprocess
import sys
import argparse


def run_tests(test_type="all", verbose=False, coverage=True):
    """运行测试"""
    cmd = ["python", "-m", "pytest"]
    
    if verbose:
        cmd.append("-v")
    
    if coverage:
        cmd.extend([
            "--cov=app",
            "--cov-report=term-missing",
            "--cov-report=html:htmlcov"
        ])
    
    # 根据测试类型选择测试路径
    if test_type == "unit":
        cmd.extend(["-m", "unit"])
    elif test_type == "integration":
        cmd.extend(["-m", "integration"])
    elif test_type == "api":
        cmd.append("tests/test_api/")
    elif test_type == "service":
        cmd.append("tests/test_services/")
    elif test_type == "model":
        cmd.append("tests/test_models/")
    elif test_type == "all":
        cmd.append("tests/")
    
    print(f"Running command: {' '.join(cmd)}")
    return subprocess.run(cmd).returncode


def main():
    parser = argparse.ArgumentParser(description="Run tests")
    parser.add_argument(
        "--type", 
        choices=["all", "unit", "integration", "api", "service", "model"],
        default="all",
        help="Type of tests to run"
    )
    parser.add_argument(
        "--verbose", "-v",
        action="store_true",
        help="Verbose output"
    )
    parser.add_argument(
        "--no-coverage",
        action="store_true",
        help="Disable coverage reporting"
    )
    
    args = parser.parse_args()
    
    exit_code = run_tests(
        test_type=args.type,
        verbose=args.verbose,
        coverage=not args.no_coverage
    )
    
    sys.exit(exit_code)


if __name__ == "__main__":
    main() 